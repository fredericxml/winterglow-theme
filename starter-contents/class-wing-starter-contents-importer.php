<?php
/*
|--------------------------------------------------------------------------
| Starter Content Importer
|--------------------------------------------------------------------------
|
| Import starter contents.
|
*/

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'wp_generate_attachment_metadata' ) ) {
	require_once ABSPATH . 'wp-admin/includes/image.php';
}

class Wing_Starter_Contents_Importer {
  /** Run one import at a time and return a WordPress error on failure. */
  public static function run() {
    if ( ! add_option( 'wing_starter_import_lock', '1', '', 'no' ) ) {
      return new WP_Error( 'wing_import_busy', __( 'Demo import is already running.', 'wing' ) );
    }

    try {
      self::import_pages();
      self::import_nav_settings();
      self::import_nav_menu();
      self::import_theme_settings();
      self::import_section_settings();
      self::import_custom_post_data();
      return true;
    } catch ( RuntimeException $error ) {
      return new WP_Error( 'wing_import_failed', $error->getMessage() );
    } finally {
      delete_option( 'wing_starter_import_lock' );
    }
  }

  private static function require_id( $result ) {
    if ( is_wp_error( $result ) || ! is_numeric( $result ) || (int) $result <= 0 ) {
      throw new RuntimeException( __( 'Demo content could not be saved. Please retry the import.', 'wing' ) );
    }
    return (int) $result;
  }

  /** Find previously imported content by its stable demo identifier. */
  private static function find_demo( $type, $key ) {
    $ids = get_posts( [
      'post_type' => $type, 'post_status' => $type === 'attachment' ? 'inherit' : 'any',
      'posts_per_page' => 1, 'fields' => 'ids', 'orderby' => 'ID', 'order' => 'ASC',
      'meta_key' => '_wing_demo_key', 'meta_value' => $key,
      'suppress_filters' => true,
    ] );
    return $ids ? (int) $ids[0] : 0;
  }

  /** Reuse managed posts; leave existing edits intact on re-import. */
  private static function import_post( $key, $data, $legacy_id = 0 ) {
    $id = self::find_demo( $data['post_type'], $key );
    if ( ! $id && $legacy_id ) {
      $id = $legacy_id;
      update_post_meta( $id, '_wing_demo_key', $key );
    }
    if ( $id ) {
      return $id;
    }
    $data['meta_input']['_wing_demo_key'] = $key;
    return self::require_id( wp_insert_post( wp_slash( $data ), true ) );
  }

  private static function legacy_page( $option, $title, $template = '' ) {
    $page_id = (int) get_option( $option );
    $page = $page_id > 0 ? get_post( $page_id ) : null;
    if ( ! $page || $page->post_type !== 'page' || $page->post_status !== 'publish' ||
         $page->post_title !== $title || $page->post_content !== '' ||
         get_post_meta( $page->ID, '_wing_demo_key', true ) ||
         ( $template && get_page_template_slug( $page->ID ) !== $template ) ) {
      return 0;
    }
    return (int) $page->ID;
  }

  private static function import_pages() {
    $home = self::import_post( 'page:home', [
      'post_title' => 'Home', 'post_type' => 'page', 'post_status' => 'publish',
      'ping_status' => 'closed', 'comment_status' => 'closed',
      'page_template' => 'custom-templates/default-home.php',
    ], self::legacy_page( 'page_on_front', 'Home', 'custom-templates/default-home.php' ) );
    $blog = self::import_post( 'page:blog', [
      'post_title' => 'Blog', 'post_type' => 'page', 'post_status' => 'publish',
      'ping_status' => 'closed', 'comment_status' => 'closed',
    ], self::legacy_page( 'page_for_posts', 'Blog' ) );

    update_option( 'page_on_front', $home );
    update_option( 'page_for_posts', $blog );
    update_option( 'show_on_front', 'page' );

    $sample = get_post( 1 );
    if ( $sample && $sample->post_type === 'post' && $sample->post_title === 'Hello world!' && ! has_post_thumbnail( 1 ) ) {
      $thumbnail = self::insert_attachment( 'blog-sample.jpg' );
      set_post_thumbnail( 1, $thumbnail );
      if ( (int) get_post_thumbnail_id( 1 ) !== $thumbnail ) {
        throw new RuntimeException( __( 'Demo thumbnail could not be saved.', 'wing' ) );
      }
    }
  }

  private static function import_nav_settings() {
    $logo = self::insert_attachment( 'site-logo.png' );
    set_theme_mod( 'header_text', 0 );
    set_theme_mod( 'custom_logo', $logo );
    set_theme_mod( 'wing_navbar_button--show_button', true );
  }

  private static function import_nav_menu() {
    $menu = wp_get_nav_menu_object( 'Primary Menu' );
    $menu_id = $menu ? (int) $menu->term_id : self::require_id( wp_create_nav_menu( 'Primary Menu' ) );
    $existing = wp_get_nav_menu_items( $menu_id ) ?: [];
    $items = [
      'Home' => home_url( '/#' ),
      'Service' => home_url( '/#wing-service' ),
      'Product' => home_url( '/#wing-product' ),
      'Testimonial' => home_url( '/#wing-testimonial' ),
      'Team' => home_url( '/#wing-team' ),
      'Client' => home_url( '/#wing-client' ),
      'Blog' => get_permalink( get_option( 'page_for_posts' ) ),
    ];
    foreach ( $items as $title => $url ) {
      $key = 'menu:' . strtolower( $title );
      $found = false;
      foreach ( $existing as $item ) {
        $stored_key = get_post_meta( $item->ID, '_wing_demo_key', true );
        if ( $stored_key === $key ) {
          // Refresh an unchanged managed link when the demo page URL changes.
          $previous_url = get_post_meta( $item->ID, '_wing_demo_url', true );
          if ( $previous_url && $item->url === $previous_url && $previous_url !== $url ) {
            update_post_meta( $item->ID, '_menu_item_url', $url );
            update_post_meta( $item->ID, '_wing_demo_url', $url );
          }
          $found = true;
          break;
        }
        if ( ! $stored_key && $item->title === $title && $item->url === $url ) {
          update_post_meta( $item->ID, '_wing_demo_key', $key );
          update_post_meta( $item->ID, '_wing_demo_url', $url );
          $found = true;
          break;
        }
      }
      if ( ! $found ) {
        $id = self::require_id( wp_update_nav_menu_item( $menu_id, 0, [
          'menu-item-title' => $title, 'menu-item-url' => $url,
          'menu-item-status' => 'publish', 'menu-item-type' => 'custom',
        ] ) );
        update_post_meta( $id, '_wing_demo_key', $key );
        update_post_meta( $id, '_wing_demo_url', $url );
      }
    }
  }

  /**
   * Import theme settings.
   *
   * @return void
   */
  private static function import_theme_settings() {
    $sections = [
      'about_us',
      'banner',
      'client',
      'contact',
      'fact',
      'faq',
      'product',
      'service',
      'team',
      'testimonial'
    ];

    // Sections Visibility
    foreach ( $sections as $section ) {
      $theme_settings['sections'][ 'wing_' . $section ] = true;
    }
  
    // Scroll To Top Button
    $theme_settings['scroll_to_top_button'] = [
      'show_button' => true,
      'size'        => '',
      'position'    => ''
    ];
    
    // WhatsApp Chat Button
    $theme_settings['wa_chat_button'] = [
      'show_button' => true,
      'number'      => '12025550144',
      'message'     => 'Halo Min, ...',
      'size'        => '',
      'position'    => ''
    ];
    update_option( 'wing_theme_settings', $theme_settings );
  }

  /**
   * Import section settings.
   *
   * @return void
   */
  private static function import_section_settings() {
    $description = 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint blanditiis obcaecati, ducimus quos minima et, natus iste atque quis culpa odio totam amet, dignissimos pariatur distinctio incidunt. Odit, nobis explicabo!';

    $about_us_image           = self::insert_attachment( 'about-us.jpg', true );
    $contact_background_image = self::insert_attachment( 'contact.jpg', true );
    
    update_option( 'wing_section_settings', [
      'wing_banner' => array(
        'background_color' => '#d3d3d3'
      ),
      'wing_about_us' => array(
        'title' => 'Few Words About Us',
        'subtitle' => 'ABOUT US',
        'description' => "Lorem ipsum dolor sit amet consectetur adipisicing elit. Voluptatem doloremque mollitia ut cupiditate aut maxime iure aliquid quaerat blanditiis omnis aspernatur ratione neque unde exercitationem, sequi distinctio eius odio?\n\nReprehenderit voluptate totam, dolor esse illum veritatis provident molestias placeat quae quidem, nihil autem repellendus nam omnis saepe deleniti eligendi dolorem quod ullam distinctio illo aperiam nisi.\n\nEnim quo, porro hic impedit totam repudiandae ad commodi nulla temporibus eveniet ratione delectus facere nobis deleniti voluptatibus reiciendis debitis quae quam repellendus aspernatur blanditiis sed pariatur. Voluptatibus doloribus illum magni eveniet quis tenetur error quo possimus? Sit repellendus aperiam culpa a reprehenderit earum?",
        'image--id' => $about_us_image['id'],
        'image--url' => $about_us_image['url']
      ),
      'wing_service' => array(
        'title' => 'Why Choose Us',
        'subtitle' => 'OUR SERVICES',
        'description' => $description,
        'background_color' => '#fafafa'
      ),
      'wing_fact' => array(
        'title' => 'Some Interesting Facts About Us',
        'subtitle' => 'FACTS',
        'description' => $description
      ),
      'wing_product' => array(
        'title' => 'The Products We Offer',
        'subtitle' => 'OUR PRODUCTS',
        'description' => $description,
        'background_color' => '#fafafa'
      ),
      'wing_testimonial' => array(
        'title' => 'What Clients Say',
        'subtitle' => 'TESTIMONIALS',
        'description' => $description
      ),
      'wing_team' => array(
        'title' => 'Meet The Crew',
        'subtitle' => 'OUR TEAM',
        'description' => $description
      ),
      'wing_client' => array(
        'title' => 'Recent Clients',
        'subtitle' => 'CLIENTS',
        'description' => $description
      ),
      'wing_faq' => array(
        'title' => 'Frequently Asked Questions',
        'subtitle' => 'FAQs',
        'description' => $description
      ),
      'wing_contact' => array(
        'title' => 'Let\'s Work Together',
        'subtitle' => 'CONTACT US',
        'description' => "Office address: 123 Example Street, Example City\n\nPhone number: +1 202 555 0144\n\nEmail : contact@example.com",
        'background_color' => '#efefef',
        'background_image--id' => $contact_background_image['id'],
        'background_image--url' => $contact_background_image['url']
      )
    ]);
  }

  /**
   * Import custom post data.
   *
   * @return void
   */
  private static function import_custom_post_data() {
    $sections = array(
      // Banner
      array(
        'id' => 'wing_banner',
        'content' => 'Lorem ipsum, dolor sit amet consectetur adipisicing elit. Cumque vitae iste doloribus nostrum mollitia. Nemo!',
        'posts' => [
          [
            'title' => 'Welcome to Winter Glow',
            'thumbnail' => self::insert_attachment( 'banner-3.jpg' ),
            'meta' => [
              'subtitle' => 'COMPANY PROFILE',
              'button_text' => 'Learn More',
              'button_link' => '#wing-about-us'
            ]
          ],
          [
            'title' => 'Welcome to Winter Glow',
            'thumbnail' => self::insert_attachment( 'banner-2.jpg' ),
            'meta' => [
              'subtitle' => 'COMPANY PROFILE',
              'button_text' => 'Learn More',
              'button_link' => '#wing-about-us'
            ]
          ],
          [
            'title' => 'Welcome to Winter Glow',
            'thumbnail' => self::insert_attachment( 'banner-1.jpg' ),
            'meta' => [
              'subtitle' => 'COMPANY PROFILE',
              'button_text' => 'Learn More',
              'button_link' => '#wing-about-us'
            ]
          ]
        ]
      ),

      // Our Services
      array(
        'id' => 'wing_service',
        'content' => 'Lorem, ipsum dolor sit amet consectetur adipisicing elit. Voluptatem, beatae quisquam iure cupiditate provident a!',
        'posts' => [
          [
            'title' => 'Dedicated Team',
            'meta' => [ 'fontawesome_icon_class' => 'fa-solid fa-user-tie' ]
          ],
          [
            'title' => 'Customer support',
            'meta' => [ 'fontawesome_icon_class' => 'fa-solid fa-headset' ]
          ],
          [
            'title' => 'Best Quality',
            'meta' => [ 'fontawesome_icon_class' => 'fa-solid fa-leaf' ]
          ]
        ]
      ),

      // Fact Numbers
      array(
        'id' => 'wing_fact',
        'posts' => [
          [
            'title' => 'Employees',
            'meta' => [
              'fontawesome_icon_class' => 'fa-solid fa-users',
              'number' => '5.500'
            ]
          ],
          [
            'title' => 'Completed Projects',
            'meta' => [
              'fontawesome_icon_class' => 'fa-solid fa-briefcase',
              'number' => '350'
            ]
          ],
          [
            'title' => 'Awards & Honours',
            'meta' => [
              'fontawesome_icon_class' => 'fa-solid fa-award',
              'number' => '125'
            ]
          ],
          [
            'title' => 'Years In Business',
            'meta' => [
              'fontawesome_icon_class' => 'fa-solid fa-globe',
              'number' => '25'
            ]
          ]
        ]
      ),

      // Our Products
      array(
        'id' => 'wing_product',
        'content' => 'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsam exercitationem libero ab a vitae aspernatur.',
        'posts' => [
          [
            'title' => 'Product 3',
            'thumbnail' => self::insert_attachment( 'product-3.jpg' ),
            'meta' => [
              'button_text' => 'See Details',
              'button_link' => '#'
            ]
          ],
          [
            'title' => 'Product 2',
            'thumbnail' => self::insert_attachment( 'product-2.jpg' ),
            'meta' => [
              'button_text' => 'See Details',
              'button_link' => '#'
            ]
          ],
          [
            'title' => 'Product 1',
            'thumbnail' => self::insert_attachment( 'product-1.jpg' ),
            'meta' => [
              'button_text' => 'See Details',
              'button_link' => '#'
            ]
          ]
        ]
      ),

      // Testimonials
      array(
        'id' => 'wing_testimonial',
        'content' => 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Animi accusantium optio asperiores nobis voluptatum. Voluptatem voluptas saepe fuga accusantium dolore, natus sit corrupti ipsa, eius, neque delectus libero enim consequatur?',
        'posts' => [
          [
            'title' => 'Tommy',
            'thumbnail' => self::insert_attachment( 'testimonial-4.jpg' ),
            'meta' => [ 'company' => 'Lorem Company' ]
          ],
          [
            'title' => 'Bob',
            'thumbnail' => self::insert_attachment( 'testimonial-3.jpg' ),
            'meta' => [ 'company' => 'Lorem Company' ]
          ],
          [
            'title' => 'Richard',
            'thumbnail' => self::insert_attachment( 'testimonial-2.jpg' ),
            'meta' => [ 'company' => 'Lorem Company' ]
          ],
          [
            'title' => 'Harry',
            'thumbnail' => self::insert_attachment( 'testimonial-1.jpg' ),
            'meta' => [ 'company' => 'Lorem Company' ]
          ]
        ]
      ),

      // Our Team
      array(
        'id' => 'wing_team',
        'content' => 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Perferendis, quidem!',
        'posts' => [
          [
            'title' => 'Jane Doe',
            'thumbnail' => self::insert_attachment( 'team-3.jpg' ),
            'meta' => [ 'position' => 'Production Manager' ]
          ],
          [
            'title' => 'Alice Roe',
            'thumbnail' => self::insert_attachment( 'team-2.jpg' ),
            'meta' => [ 'position' => 'General Manager' ]
          ],
          [
            'title' => 'John Doe',
            'thumbnail' => self::insert_attachment( 'team-1.jpg' ),
            'meta' => [ 'position' => 'Chief Executive Officer' ]
          ]
        ]
      ),

      // Recent Clients
      array(
        'id' => 'wing_client',
        'posts' => [
          [
            'title' => 'Client 5',
            'thumbnail' => self::insert_attachment( 'client-5.png' ),
            'meta' => [ 'link' => '#' ]
          ],
          [
            'title' => 'Client 4',
            'thumbnail' => self::insert_attachment( 'client-4.png' ),
            'meta' => [ 'link' => '#' ]
          ],
          [
            'title' => 'Client 3',
            'thumbnail' => self::insert_attachment( 'client-3.png' ),
            'meta' => [ 'link' => '#' ]
          ],
          [
            'title' => 'Client 2',
            'thumbnail' => self::insert_attachment( 'client-2.png' ),
            'meta' => [ 'link' => '#' ]
          ],
          [
            'title' => 'Logoipsum',
            'thumbnail' => self::insert_attachment( 'client-6.png' ),
            'meta' => [ 'link' => '#' ]
          ],
          [
            'title' => 'FD Code Studio',
            'thumbnail' => self::insert_attachment( 'client-fdcodestudio.png' ),
            'meta' => [ 'link' => '#' ]
          ],
          [
            'title' => 'Client 1',
            'thumbnail' => self::insert_attachment( 'client-1.png' ),
            'meta' => [ 'link' => '#' ]
          ]
        ]
      ),

      // Frequently Asked Questions
      array(
        'id' => 'wing_faq',
        'content' => 'Lorem, ipsum dolor sit amet consectetur adipisicing elit. Voluptatem, beatae quisquam iure cupiditate provident a!',
        'posts' => [
          [ 'title' => 'Question Item #3', ],
          [ 'title' => 'Question Item #2', ],
          [ 'title' => 'Question Item #1', ]
        ]
      )
    );
    
    // For each section
    foreach ( $sections as $section ) {
      // For each post in the section
      foreach ( $section['posts'] as $index => $post ) {
        $postarr = array(
          'post_type' => $section['id'],
          'post_title' => $post['title'],
          'post_status' => 'publish',
          'ping_status' => 'closed',
          'comment_status' => 'closed',
        );

        if ( isset( $section['content'] ) ) {
          $postarr['post_content'] = $section['content'];
        }
        if ( isset( $post['meta'] ) ) {
          $postarr['meta_input'] = [ 'wing_section_meta' => [ $post['meta'] ] ];
        }

        $key = $section['id'] . ':' . $index;
        $post_id = self::find_demo( $postarr['post_type'], $key );
        if ( ! $post_id ) {
          $post_id = self::import_post( $key, $postarr, self::legacy_section_post( $postarr, $post ) );
        }
        if ( isset( $post['thumbnail'] ) && ! has_post_thumbnail( $post_id ) ) {
          set_post_thumbnail( $post_id, $post['thumbnail'] );
          if ( (int) get_post_thumbnail_id( $post_id ) !== (int) $post['thumbnail'] ) {
            throw new RuntimeException( __( 'Demo thumbnail could not be saved.', 'wing' ) );
          }
        }
      }
    }
  }

  /** Recognize an unchanged legacy demo post, never an ambiguous match. */
  private static function legacy_section_post( $data, $demo ) {
    $matches = [];
    foreach ( get_posts( [ 'post_type' => $data['post_type'], 'post_status' => 'publish',
      'title' => $data['post_title'], 'posts_per_page' => -1 ] ) as $candidate ) {
      if ( get_post_meta( $candidate->ID, '_wing_demo_key', true ) ||
           $candidate->post_content !== ( $data['post_content'] ?? '' ) ||
           ( isset( $demo['meta'] ) && get_post_meta( $candidate->ID, 'wing_section_meta', true ) !== [ $demo['meta'] ] ) ||
           ( isset( $demo['thumbnail'] ) && (int) get_post_thumbnail_id( $candidate->ID ) !== (int) $demo['thumbnail'] ) ) {
        continue;
      }
      $matches[] = (int) $candidate->ID;
    }
    return count( $matches ) === 1 ? $matches[0] : 0;
  }

  private static function insert_attachment( $filename, $get_url = false ) {
    $path = WING_THEME_PATH . 'starter-contents/images/' . $filename;
    $key = 'media:' . $filename;
    $id = self::find_demo( 'attachment', $key );
    if ( $id && ! is_readable( get_attached_file( $id ) ) ) {
      delete_post_meta( $id, '_wing_demo_key', $key );
      $id = 0;
    }
    if ( ! $id ) {
      $contents = is_readable( $path ) ? file_get_contents( $path ) : false;
      if ( false === $contents ) {
        throw new RuntimeException( __( 'A bundled demo image could not be read.', 'wing' ) );
      }
      // Reuse an exact legacy image without taking ownership of unrelated media.
      $matches = [];
      foreach ( get_posts( [ 'post_type' => 'attachment', 'post_status' => 'inherit',
        'posts_per_page' => -1, 'meta_key' => '_wp_attached_file',
        'meta_value' => pathinfo( $filename, PATHINFO_FILENAME ), 'meta_compare' => 'LIKE' ] ) as $candidate ) {
        $file = wp_get_original_image_path( $candidate->ID ) ?: get_attached_file( $candidate->ID );
        if ( ! get_post_meta( $candidate->ID, '_wing_demo_key', true ) && $file && is_readable( $file ) &&
             hash_file( 'sha256', $file ) === hash( 'sha256', $contents ) ) {
          $matches[] = (int) $candidate->ID;
        }
      }
      if ( count( $matches ) === 1 ) {
        $id = $matches[0];
        update_post_meta( $id, '_wing_demo_key', $key );
      } else {
        $upload = wp_upload_bits( $filename, null, $contents );
        if ( ! empty( $upload['error'] ) || empty( $upload['file'] ) || empty( $upload['url'] ) ) {
          throw new RuntimeException( __( 'A demo image could not be uploaded.', 'wing' ) );
        }
        $attachment = wp_insert_attachment( [
          'guid' => $upload['url'], 'post_mime_type' => $upload['type'],
          'meta_input' => [ '_wing_demo_key' => $key ],
        ], $upload['file'], 0, true );
        if ( is_wp_error( $attachment ) || ! $attachment ) {
          wp_delete_file( $upload['file'] );
        }
        $id = self::require_id( $attachment );
      }
    }
    $file = get_attached_file( $id );
    if ( ! wp_get_attachment_metadata( $id ) ) {
      $metadata = wp_generate_attachment_metadata( $id, $file );
      if ( is_wp_error( $metadata ) || empty( $metadata ) ) {
        throw new RuntimeException( __( 'Demo image metadata could not be generated.', 'wing' ) );
      }
      wp_update_attachment_metadata( $id, $metadata );
      if ( ! wp_get_attachment_metadata( $id ) ) {
        throw new RuntimeException( __( 'Demo image metadata could not be saved.', 'wing' ) );
      }
    }
    $url = wp_get_attachment_url( $id );
    if ( ! $url ) {
      throw new RuntimeException( __( 'Demo image URL is unavailable.', 'wing' ) );
    }
    return $get_url ? [ 'id' => $id, 'url' => $url ] : $id;
  }
}
