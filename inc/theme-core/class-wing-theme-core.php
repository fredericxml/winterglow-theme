<?php
/*
|--------------------------------------------------------------------------
| Theme Core Settings
|--------------------------------------------------------------------------
|
| Setup the core functionality of the theme.
|
*/

defined( 'ABSPATH' ) || exit;

class Wing_Theme_Core {
  /**
   * List of sections with their corresponding display name.
   *
   * @var array
   */
  protected $sections;

  /**
   * Constructor
   */
  public function __construct() {
    $this->set_sections_map();
    add_action( 'wp_head', [ $this, 'theme_guard_style_support' ] );
    add_action( 'rest_api_init', [ $this, 'create_routes' ] );
    add_action( 'admin_menu', [ $this, 'register_menu' ] );
    add_action( 'admin_notices', [ $this, 'theme_guard_notification_support' ] );
  }

  /**
   * Register menu for the theme main pages.
   *
   * @return void
   */
  public function register_menu() {
    add_menu_page(
      'Winter Glow',
      'Winter Glow',
      'manage_options',
      'wing-theme-core',
      [ $this, 'render_welcome_page' ],
      '',
      30
    );
    add_submenu_page(
      'wing-theme-core',
      'Starter Contents',
      'Starter Contents',
      'manage_options',
      'wing-starter-contents',
      [ $this, 'render_import_starter_contents_page' ]
    );
    add_submenu_page(
      'wing-theme-core',
      'Theme Settings',
      'Settings',
      'manage_options',
      'wing-theme-settings',
      [ $this, 'render_setting_page' ]
    );
    add_submenu_page(
      'wing-theme-core',
      'License',
      'License',
      'manage_options',
      'wing-license-management',
      [ $this, 'render_license_management_page' ]
    );
  }

  /**
   * Set the list of sections with their corresponding display name.
   *
   * @return void
   */
  protected function set_sections_map() {
    $this->sections = require WING_THEME_PATH . 'inc/theme-core/sections-map.php';
  }
  
  /**
   * Render the welcome page view.
   *
   * @return void
   */
  public function render_welcome_page() {
    require_once WING_THEME_PATH . 'inc/theme-core/templates/welcome.php';
  }

  /**
   * Render the setting page view.
   *
   * @return void
   */
  public function render_setting_page() {
    $settings = get_option( 'wing_theme_settings', [] );

    require_once WING_THEME_PATH . 'inc/theme-core/templates/theme-settings.php';
  }

  /**
   * Render the import starter contents view.
   *
   * @return void
   */
  public function render_import_starter_contents_page() {
    $settings = get_option( 'wing_theme_settings', [] );

    require_once WING_THEME_PATH . 'inc/theme-core/templates/import-starter-contents.php';
  }
  
  /**
   * Render the license management view.
   *
   * @return void
   */
  public function render_license_management_page() {
    self::activate_license();
    require_once WING_THEME_PATH . 'inc/theme-core/templates/license-activation.php';
  }

  /**
   * Set the theme installation date.
   *
   * @return void
   */
  public static function set_installation_date() {
    if ( ! get_option( 'wing_installation_date' ) ) {
      $today = new DateTime();
      update_option( 'wing_installation_date', $today->format( 'Y-m-d' ) );
    }
  }

  /**
   * Register routes for API calls.
   *
   * @return void
   */
  public function create_routes() {
    register_rest_route( 'flm/v1', '/update-license', [
      'methods' => 'POST',
      'callback' => [ $this, 'update_license_data' ],
      'permission_callback' => [ $this, 'authorize_license_callback' ]
    ]);

    register_rest_route( 'flm/v1', '/remove-domain', [
      'methods' => 'POST',
      'callback' => [ $this, 'remove_registered_domain' ],
      'permission_callback' => [ $this, 'authorize_license_callback' ]
    ]);
  }
  
  /** Authenticate server callbacks using the configured shared secret. */
  public function authorize_license_callback( WP_REST_Request $request ) {
    $secret = $request['secret_key'];
    return is_string( WING_SPECIAL_SECRET_KEY ) && WING_SPECIAL_SECRET_KEY !== '' &&
      is_string( $secret ) && hash_equals( WING_SPECIAL_SECRET_KEY, $secret );
  }

  /** Validate the license fields before replacing local state. */
  private static function normalize_license_data( $status, $expiry, $key, $email, $domains ) {
    foreach ( [ $status, $expiry, $key, $email ] as $field ) {
      if ( ! is_string( $field ) ) {
        return new WP_Error( 'wing_invalid_license', 'Invalid license data.', [ 'status' => 400 ] );
      }
    }
    $date = preg_match( '/^\d{4}-\d{2}-\d{2}$/D', $expiry ) ? DateTime::createFromFormat( '!Y-m-d', $expiry ) : false;
    if ( ! $date || $date->format( 'Y-m-d' ) !== $expiry || $key === '' || $status === '' || ! is_array( $domains ) ) {
      return new WP_Error( 'wing_invalid_license', 'Invalid license data.', [ 'status' => 400 ] );
    }
    $normalized = [];
    foreach ( $domains as $domain ) {
      if ( ! is_string( $domain ) || trim( $domain ) === '' ) {
        return new WP_Error( 'wing_invalid_domain', 'Invalid registered domain.', [ 'status' => 400 ] );
      }
      $normalized[] = sanitize_text_field( $domain );
    }
    return [
      'status' => sanitize_text_field( $status ),
      'date_expiry' => $expiry,
      'lic_key' => sanitize_text_field( $key ),
      'email' => sanitize_email( $email ),
      'registered_domains' => $normalized
    ];
  }

  /** Request the legacy licensing API over verified HTTPS. */
  private static function request_license_server( $params ) {
    if ( ! is_string( WING_SPECIAL_SECRET_KEY ) || WING_SPECIAL_SECRET_KEY === '' ||
         ! is_string( WING_LICENSE_SERVER_URL ) || wp_parse_url( WING_LICENSE_SERVER_URL, PHP_URL_SCHEME ) !== 'https' ) {
      return new WP_Error( 'wing_license_config', 'Configure the HTTPS licensing server URL and secret in wp-config.php.' );
    }
    $query = add_query_arg( array_map( 'rawurlencode', $params ), WING_LICENSE_SERVER_URL );
    $response = wp_safe_remote_get( $query, [ 'timeout' => 20, 'sslverify' => true, 'redirection' => 0 ] );
    if ( is_wp_error( $response ) || wp_remote_retrieve_response_code( $response ) !== 200 ) {
      return new WP_Error( 'wing_license_connection', 'Unable to contact the licensing server.' );
    }
    $data = json_decode( wp_remote_retrieve_body( $response ) );
    if ( ! is_object( $data ) || ! isset( $data->result ) ) {
      return new WP_Error( 'wing_license_response', 'Invalid response from the licensing server.' );
    }
    if ( $data->result !== 'success' ) {
      return new WP_Error( 'wing_license_rejected', 'The licensing server rejected the request.' );
    }
    return $data;
  }

  private static function license_notice( $message, $success = false ) {
    echo '<div id="message" class="notice ' . ( $success ? 'notice-success' : 'notice-error' ) . '"><p>' . esc_html( $message ) . '</p></div>';
  }

  /**
   * Update license data locally whenever it has been updated on the license server.
   * This method also used to update the status of license expiration.
   * To ensure license integrity between client and server.
   *
   * @param  WP_REST_Request $request
   * @return mixed
   */
  public function update_license_data( WP_REST_Request $request ) {
    $data = self::normalize_license_data( $request['lic_status'], $request['date_expiry'], $request['license_key'], $request['email'], $request['registered_domains'] );
    if ( is_wp_error( $data ) ) {
      return $data;
    }
    update_option( 'wing_lic_data', $data );

    return rest_ensure_response( [ 'message' => 'License data was successfully updated!' ] );
  }
  
  /**
   * Delete license data locally when the domain has been removed
   * from the license server.
   *
   * @return mixed
   */
  public function remove_registered_domain( WP_REST_Request $request ) {
    $data = get_option( 'wing_lic_data' );
    $current_domain = trim( str_replace( [ 'http://', 'https://', 'www.' ], '', get_home_url() ), '/' );
    if ( ! is_string( $request['license_key'] ) || ! is_string( $request['current_domain'] ) ||
         $request['current_domain'] !== $current_domain ||
         ( ! empty( $data ) && ( $data['lic_key'] ?? '' ) !== $request['license_key'] ) ) {
      return new WP_Error( 'wing_invalid_domain', 'License or domain does not match.', [ 'status' => 400 ] );
    }
    delete_option( 'wing_lic_data' );
    
    return rest_ensure_response([
      'status'  => 'success',
      'message' => 'The domain was successfully removed!'
    ]);
  }

  /**
   * Handle the license activation process where an API request
   * will be sent to the license server. After a successful activation,
   * this method will call update_local_license() to update the license data locally.
   *
   * @return void
   */
  public static function activate_license() {
    if ( ! wing_can_submit( 'activate_license' ) ) {
      return;
    }
    $license_key = sanitize_text_field( wing_post_string( 'wing_license_key' ) );
    if ( $license_key === '' ) {
      self::license_notice( 'Please enter a license key.' );
      return;
    }
    $current_domain = trim( str_replace( [ 'http://', 'https://', 'www.' ], '', get_home_url() ), '/' );
    $result = self::request_license_server( [
      'rest_route' => '',
      'slm_action' => 'slm_activate',
      'license_key' => $license_key,
      'registered_domain' => $current_domain,
      'secret_key' => WING_SPECIAL_SECRET_KEY
    ] );
    if ( is_wp_error( $result ) ) {
      self::license_notice( $result->get_error_message() );
      return;
    }
    if ( self::update_local_license( $license_key ) ) {
      self::license_notice( 'Selamat, tema Winter Glow Anda telah berhasil diaktivasi. Nikmati kemudahan mengelola website bersama Winter Glow!', true );
    }
  }

  /**
   * Store the license data of the successfully activated key where
   * an API request is sent to retrieve the data.
   * This method will be called if and only if the activation was success.
   * It will return true/false indicating the process status.
   *
   * @param  string $license_key
   * @return boolean
   */
  private static function update_local_license( $license_key ) {
    $data = self::request_license_server( [
      'rest_route' => '',
      'slm_action' => 'slm_check',
      'license_key' => $license_key,
      'secret_key' => WING_SPECIAL_SECRET_KEY
    ] );
    if ( is_wp_error( $data ) ) {
      self::license_notice( $data->get_error_message() );
      return false;
    }
    $domains = [];
    if ( ! isset( $data->registered_domains ) || ! is_array( $data->registered_domains ) ) {
      self::license_notice( 'Invalid registered domains in licensing response.' );
      return false;
    }
    foreach ( $data->registered_domains as $domain ) {
      $domains[] = is_object( $domain ) ? ( $domain->registered_domain ?? null ) : null;
    }
    $license = self::normalize_license_data( $data->status ?? null, $data->date_expiry ?? null, $data->license_key ?? null, $data->email ?? null, $domains );
    if ( is_wp_error( $license ) ) {
      self::license_notice( $license->get_error_message() );
      return false;
    }
    if ( $license['lic_key'] !== $license_key ) {
      self::license_notice( 'The licensing response did not match the requested key.' );
      return false;
    }
    update_option( 'wing_lic_data', $license );
    return true;
  }

  /**
   * Support the Wing_Theme_Guard::is_safe() by providing admin notice.
   *
   * @return void
   */
  public function theme_guard_notification_support() {
    $license_data = get_option( 'wing_lic_data' );

    if ( empty( $license_data ) ) {
      $today    = new DateTime();
      $interval = $today->diff( new DateTime( get_option( 'wing_installation_date' ) ) );
      $used     = intval( $interval->format( '%a' ) );

      if ( $used <= 30 ) {
        $left = 30 - $used;

        echo '<div class="notice notice-warning"><p>';
        echo 'PENTING: Template Anda sedang berada pada masa trial yang akan berakhir ';
        echo ( $left > 1 ? "dalam $left hari" : ( $left === 1 ? 'besok' : 'hari ini' ) );
        echo '. Segera lakukan aktivasi agar tema Anda tetap aktif!';
        echo '</p></div>';
      }
      else {
        echo '<div class="notice notice-warning"><p>';
        echo 'PENTING: Template Anda sedang tidak aktif. Semua gambar halaman utama menjadi blur!';
        echo '</p></div>';
      }
    }
  }

  /**
   * Support the Wing_Theme_Guard::is_safe() by providing style sheet.
   *
   * @return void
   */
  public function theme_guard_style_support() {
    if ( ! Wing_Theme_Guard::is_safe() ) {
      echo '<style>.wing .section i { filter: blur(8px); } .wing .section img { filter: blur(1px); }</style>';
    }
  }
}

class Wing_Theme_Guard {
  public static function is_safe() {
    $today        = new DateTime();
    $license_data = get_option( 'wing_lic_data' );
    
    if ( empty( $license_data ) ) {
      $interval = $today->diff( new DateTime( get_option( 'wing_installation_date' ) ) );
      $used     = intval( $interval->format( '%a' ) );

      // Validation
      if ( $interval->format( '%R' ) === '+' ) {
        return false;
      }
      
      if ( $used <= 30 ) {
        return true;
      } else {
        return false;
      }
    }

    $current_domain = trim( str_replace( [ 'http://', 'https://', 'www.' ], '', get_home_url() ), '/' );
    if ( ! is_array( $license_data ) || ! isset( $license_data['date_expiry'], $license_data['status'], $license_data['registered_domains'] ) ||
         ! is_string( $license_data['date_expiry'] ) || ! is_array( $license_data['registered_domains'] ) ) {
      return false;
    }
    $expiry = preg_match( '/^\d{4}-\d{2}-\d{2}$/D', $license_data['date_expiry'] ) ? DateTime::createFromFormat( '!Y-m-d', $license_data['date_expiry'] ) : false;
    if ( ! $expiry || $expiry->format( 'Y-m-d' ) !== $license_data['date_expiry'] ) {
      return false;
    }
    $interval = $today->diff( $expiry );

    $is_active       = $license_data['status'] === 'active' ? true : false;
    $is_valid_domain = in_array( $current_domain, $license_data['registered_domains'], true );
    $is_not_expired  = $interval->format( '%R' ) === '+'; // Greater than today
    
    if ( $is_active && $is_not_expired && $is_valid_domain ) {
      return true;
    } else {
      return false;
    }
  }
}

// Set these constants in wp-config.php for licensed installations.
if ( ! defined( 'WING_LICENSE_SERVER_URL' ) ) {
  define( 'WING_LICENSE_SERVER_URL', '' );
}
if ( ! defined( 'WING_SPECIAL_SECRET_KEY' ) ) {
  define( 'WING_SPECIAL_SECRET_KEY', '' );
}

Wing_Theme_Core::set_installation_date();
new Wing_Theme_Core();