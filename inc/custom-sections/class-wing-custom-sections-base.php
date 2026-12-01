<?php
/*
|--------------------------------------------------------------------------
| Custom Sections Base Class
|--------------------------------------------------------------------------
|
| This class provides the basic functions that the custom sections will use.
| The utilities include loading sections configurations from sections-config.php
| and managing settings storage of the settings on each section.
|
*/

defined( 'ABSPATH' ) || exit;

class Wing_Custom_Sections_Base {
  /**
   * List of sections with current type.
   *
   * @var array
   */
  protected $sections;

  /**
   * Constructor
   *
   * @param  string $type
   * @return void
   */
  protected function __construct( $type ) {
    $this->load_config( $type );
    $this->update_settings();
    add_action( 'admin_menu', [ $this, 'add_separator' ] );
  }

  /**
   * Load sections config and save appropriate type to class variable.
   * An empty array will be set if none of current type section is activated.
   *
   * @param  string $type
   * @return void
   */
  private function load_config( $type ) {
    require WING_THEME_PATH . 'inc/custom-sections/sections-config.php';
    $this->sections = wing_get( $sections[ $type ], [] );
  }

  /**
   * Setup the updater if any setting form is submitted and break the loop
   * while it has been updated to avoid redundant check. The section settings
   * is taken from section config.
   *
   * @return void
   */
  private function update_settings() {
    if ( is_admin() && current_user_can( 'manage_options' ) ) {
      $section_settings = get_option( 'wing_section_settings', [] );
      
      foreach ( $this->sections as $section ) {
        if ( wing_can_submit( 'update_section_' . $section['id'] ) ) {

          foreach ( $section['settings']['fields'] as $field ) {
            $name = 'wing_section_' . $section['id'] . '_' . $field;
            if ( ! isset( $_POST[ $name ] ) || ! is_string( $_POST[ $name ] ) ) {
              continue;
            }
            $value = wing_post_string( $name );

            // Determine how the data should be sanitized.
            switch ( $field ) {
              case 'img_src':
              case 'bg_img_src':
              case 'image--url':
              case 'background_image--url':
                $value = esc_url_raw( $value );
                break;

              case 'image--id':
              case 'background_image--id':
              case 'padding':
                $value = wing_pixel_value( $value );
                break;

              case 'n_columns':
                $value = in_array( $value, [ '', '1', '2', '3', '4' ], true ) ? $value : '';
                break;

              case 'background_color':
                $value = sanitize_hex_color( $value ) ?? '';
                break;

              case 'description':
                $value = sanitize_textarea_field( $value );
                break;

              default:
                $value = sanitize_text_field( $value );
            }

            $section_settings[ $section['id'] ][ $field ] = $value;
          }
          update_option( 'wing_section_settings', $section_settings );
          break;
        }
      }
    }
  }

  /**
   * Render the setting page view.
   *
   * @param  array $section
   * @return void
   */
  protected function render_setting_page( $section ) {
    if ( ! current_user_can( 'manage_options' ) ) {
      return;
    }

    // Get available setting fields for a particular section.
    $section_fields = [];
    foreach ($this->sections as $section_config) {
      if ( $section['id'] === $section_config['id'] ) {
        $section_fields = $section_config['settings']['fields'];
        break;
      }
    }

    // Get the setting value for each field in a particular section.
    $section_settings = get_option( 'wing_section_settings', [] );
    $settings = wing_get( $section_settings[ $section['id'] ], [] );
    
    // Render the view.
    require_once WING_THEME_PATH . 'inc/custom-sections/templates/setting-page.php';
  }

  /**
   * Add separator for custom sections to the admin menu.
   *
   * @return void
   */
  public function add_separator() {
    global $menu;
    $menu[29] = ['', 'read', '', '', 'wp-menu-separator'];
  }
}