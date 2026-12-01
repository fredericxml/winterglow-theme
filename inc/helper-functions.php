<?php
/*
|--------------------------------------------------------------------------
| Helper Functions
|--------------------------------------------------------------------------
|
| Provide basic helper functionality.
|
*/

defined( 'ABSPATH' ) || exit;

/**
 * Check whether certain section is active and mark as inactive if the
 * section setting is not found.
 *
 * @param  array  $theme_settings
 * @param  string $section
 * @return bool
 */
function wing_section_is_active( $theme_settings, $section ) {
  return wing_get( $theme_settings['sections'][ $section ], false );
}

/**
 * Check by reference whether the value exists or not. If there is, then
 * return it. Otherwise, return a default value.
 *
 * @param  mixed &$value
 * @param  mixed $default
 * @return mixed
 */
function wing_get( &$value, $default = null ) {
  return isset( $value ) ? $value : $default;
}

/**
 * Echo the images full URL.
 *
 * @param  string $filename
 * @return void
 */
function wing_img_url( $filename ) {
  echo WING_THEME_URL . 'assets/images/' . $filename;
}

/**
 * Echo escaped CSS style string.
 *
 * @param  array $style_array
 * @return void
 */
function wing_generate_style_string( $style_array ) {
  $style_string = '';
  $empty_values = [ 'px', 'url()' ];

  foreach ( $style_array as $key => $value ) {
    if ( empty( $value ) || in_array( $value, $empty_values ) ) {
      continue;
    }
    $style_string .= $key . ':' . $value . ';';
  }
  
  echo esc_attr( safecss_filter_attr( $style_string ) );
}

/** Validate a scalar POST nonce and the capability required by the form. */
function wing_can_submit( $action, $capability = 'manage_options' ) {
  return is_admin() && current_user_can( $capability ) &&
    isset( $_POST['wing_nonce'] ) && is_string( $_POST['wing_nonce'] ) &&
    wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['wing_nonce'] ) ), $action );
}

/** Read a scalar form value without WordPress request slashes. */
function wing_post_string( $key, $default = '' ) {
  return isset( $_POST[ $key ] ) && is_string( $_POST[ $key ] ) ? wp_unslash( $_POST[ $key ] ) : $default;
}

/** Preserve blank numeric settings and accept only whole pixel values. */
function wing_pixel_value( $value, $allow_negative = false ) {
  return preg_match( $allow_negative ? '/^-?[0-9]+$/' : '/^[0-9]+$/', $value ) ? $value : '';
}

/** Read section metadata in the existing nested storage format. */
function wing_section_meta( $post_id ) {
  $stored = get_post_meta( $post_id, 'wing_section_meta', true );
  return is_array( $stored ) && isset( $stored[0] ) && is_array( $stored[0] ) ? $stored[0] : [];
}

/** Return a supported grid column count or the section default. */
function wing_section_columns( $settings, $default ) {
  $value = $settings['n_columns'] ?? null;
  return ( is_string( $value ) || is_int( $value ) ) &&
    in_array( (string) $value, [ '1', '2', '3', '4' ], true ) ? (int) $value : $default;
}
