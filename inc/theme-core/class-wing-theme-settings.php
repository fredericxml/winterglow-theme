<?php
/*
|--------------------------------------------------------------------------
| Theme Settings
|--------------------------------------------------------------------------
|
| Handle the process of customizing theme settings, i.e. sections visibility,
| scroll to top button, and WhatsApp chat button.
|
*/

defined( 'ABSPATH' ) || exit;

class Wing_Theme_Settings extends Wing_Theme_Core {
  /**
   * Constructor
   * 
   * Call the set_sections_map() to initialize the $this->sections variable.
   *
   * @return void
   */
  public function __construct() {
    $this->set_sections_map();
    $this->update_settings();
  }

  /**
   * Setup the updater if the setting form is submitted and do refresh to
   * make the sections on the menu list updated automatically.
   *
   * @return void
   */
  private function update_settings() {
    if ( wing_can_submit( 'update_theme_settings' ) ) {
      $theme_settings = get_option( 'wing_theme_settings', [] );

      // Sections Visibility
      foreach ( $this->sections as $section ) {
        $theme_settings['sections'][ $section['id'] ] = isset( $_POST['wing_section_' . $section['id']] );
      }
    
      // Scroll To Top Button
      $theme_settings['scroll_to_top_button'] = [
        'show_button' => isset( $_POST['wing_scroll_to_top_button'] ),
        'size'        => wing_pixel_value( wing_post_string( 'wing_scroll_to_top_button_size' ) ),
        'position'    => wing_pixel_value( wing_post_string( 'wing_scroll_to_top_button_position' ), true )
      ];
      
      // WhatsApp Chat Button
      $theme_settings['wa_chat_button'] = [
        'show_button' => isset( $_POST['wing_wa_chat_button'] ),
        'number'      => sanitize_text_field( wing_post_string( 'wing_wa_chat_button_number' ) ),
        'message'     => sanitize_textarea_field( wing_post_string( 'wing_wa_chat_button_message' ) ),
        'size'        => wing_pixel_value( wing_post_string( 'wing_wa_chat_button_size' ) ),
        'position'    => wing_pixel_value( wing_post_string( 'wing_wa_chat_button_position' ), true )
      ];
      
      update_option( 'wing_theme_settings', $theme_settings );
      wp_safe_redirect( admin_url( 'admin.php?page=wing-theme-settings' ) );
      exit;
    }
  }
}

new Wing_Theme_Settings();