<?php
/*
|--------------------------------------------------------------------------
| Starter Content Controller
|--------------------------------------------------------------------------
|
| Control when to import the starter contents.
|
*/

defined( 'ABSPATH' ) || exit;

class Wing_Starter_Contents_Controller {
  private $request_error;
  public function __construct() {
    add_action( 'admin_init', [ $this, 'handle_imports' ] );
    add_action( 'admin_notices', [ $this, 'render_notice' ] );
  }

  public function handle_imports() {
    if ( ! current_user_can( 'manage_options' ) || wp_doing_ajax() ) {
      return;
    }
    $manual = wing_can_submit( 'import_starter_contents' );
    $first = ! get_option( 'wing_has_imported_starter_contents' );
    if ( ! $manual && ( ! $first || get_option( 'wing_starter_import_error' ) ) ) {
      return;
    }
    $result = Wing_Starter_Contents_Importer::run();
    if ( is_wp_error( $result ) ) {
      if ( $result->get_error_code() === 'wing_import_busy' ) {
        if ( $manual ) {
          $this->request_error = $result->get_error_message();
        }
      } else {
        update_option( 'wing_starter_import_error', $result->get_error_message(), false );
      }
      return;
    }
    update_option( 'wing_has_imported_starter_contents', true );
    delete_option( 'wing_starter_import_error' );
    if ( $manual ) {
      add_action( 'admin_notices', function () {
        echo '<div class="notice notice-success is-dismissible"><p>' . esc_html__( 'Demo content imported successfully.', 'wing' ) . '</p></div>';
      } );
    } elseif ( $first ) {
      wp_safe_redirect( admin_url( 'admin.php?page=wing-license-management' ) );
      exit;
    }
  }

  public function render_notice() {
    if ( ! current_user_can( 'manage_options' ) ) {
      return;
    }
    $error = $this->request_error ?: get_option( 'wing_starter_import_error' );
    if ( $error ) {
      echo '<div class="notice notice-error"><p>' . esc_html( $error ) . '</p></div>';
    }
  }
}

new Wing_Starter_Contents_Controller();
