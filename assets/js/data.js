const DEMO_SEED = {
  "settings": {
    "sections": {
      "wing_about_us": true,
      "wing_banner": true,
      "wing_client": true,
      "wing_contact": true,
      "wing_fact": true,
      "wing_faq": true,
      "wing_product": true,
      "wing_service": true,
      "wing_team": true,
      "wing_testimonial": true
    },
    "scroll_to_top_button": {
      "show_button": true,
      "size": "",
      "position": ""
    },
    "wa_chat_button": {
      "show_button": true,
      "number": "12025550144",
      "message": "Halo Min, ...",
      "size": "",
      "position": ""
    }
  },
  "sections": {
    "wing_banner": {
      "background_color": "#d3d3d3"
    },
    "wing_about_us": {
      "title": "Few Words About Us",
      "subtitle": "ABOUT US",
      "description": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Voluptatem doloremque mollitia ut cupiditate aut maxime iure aliquid quaerat blanditiis omnis aspernatur ratione neque unde exercitationem, sequi distinctio eius odio?\n\nReprehenderit voluptate totam, dolor esse illum veritatis provident molestias placeat quae quidem, nihil autem repellendus nam omnis saepe deleniti eligendi dolorem quod ullam distinctio illo aperiam nisi.\n\nEnim quo, porro hic impedit totam repudiandae ad commodi nulla temporibus eveniet ratione delectus facere nobis deleniti voluptatibus reiciendis debitis quae quam repellendus aspernatur blanditiis sed pariatur. Voluptatibus doloribus illum magni eveniet quis tenetur error quo possimus? Sit repellendus aperiam culpa a reprehenderit earum?",
      "image--id": 13,
      "image--url": "starter-contents/images/about-us.webp"
    },
    "wing_service": {
      "title": "Why Choose Us",
      "subtitle": "OUR SERVICES",
      "description": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint blanditiis obcaecati, ducimus quos minima et, natus iste atque quis culpa odio totam amet, dignissimos pariatur distinctio incidunt. Odit, nobis explicabo!",
      "background_color": "#fafafa"
    },
    "wing_fact": {
      "title": "Some Interesting Facts About Us",
      "subtitle": "FACTS",
      "description": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint blanditiis obcaecati, ducimus quos minima et, natus iste atque quis culpa odio totam amet, dignissimos pariatur distinctio incidunt. Odit, nobis explicabo!"
    },
    "wing_product": {
      "title": "The Products We Offer",
      "subtitle": "OUR PRODUCTS",
      "description": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint blanditiis obcaecati, ducimus quos minima et, natus iste atque quis culpa odio totam amet, dignissimos pariatur distinctio incidunt. Odit, nobis explicabo!",
      "background_color": "#fafafa"
    },
    "wing_testimonial": {
      "title": "What Clients Say",
      "subtitle": "TESTIMONIALS",
      "description": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint blanditiis obcaecati, ducimus quos minima et, natus iste atque quis culpa odio totam amet, dignissimos pariatur distinctio incidunt. Odit, nobis explicabo!"
    },
    "wing_team": {
      "title": "Meet The Crew",
      "subtitle": "OUR TEAM",
      "description": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint blanditiis obcaecati, ducimus quos minima et, natus iste atque quis culpa odio totam amet, dignissimos pariatur distinctio incidunt. Odit, nobis explicabo!"
    },
    "wing_client": {
      "title": "Recent Clients",
      "subtitle": "CLIENTS",
      "description": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint blanditiis obcaecati, ducimus quos minima et, natus iste atque quis culpa odio totam amet, dignissimos pariatur distinctio incidunt. Odit, nobis explicabo!"
    },
    "wing_faq": {
      "title": "Frequently Asked Questions",
      "subtitle": "FAQs",
      "description": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint blanditiis obcaecati, ducimus quos minima et, natus iste atque quis culpa odio totam amet, dignissimos pariatur distinctio incidunt. Odit, nobis explicabo!"
    },
    "wing_contact": {
      "title": "Let's Work Together",
      "subtitle": "CONTACT US",
      "description": "Office address: 123 Example Street, Example City\n\nPhone number: +1 202 555 0144\n\nEmail : contact@example.com",
      "background_color": "#efefef",
      "background_image--id": 14,
      "background_image--url": "starter-contents/images/contact.webp"
    }
  },
  "mods": {
    "header_text": 0,
    "custom_logo": 5,
    "wing_navbar_button--show_button": true
  },
  "config": [
    {
      "id": "wing_about_us",
      "name": "About Us",
      "settings": {
        "fields": [
          "title",
          "subtitle",
          "description",
          "image--id",
          "image--url",
          "image--alt",
          "padding",
          "background_color",
          "background_image--id",
          "background_image--url",
          "background_image--alt"
        ]
      }
    },
    {
      "id": "wing_contact",
      "name": "Contact Us",
      "settings": {
        "fields": [
          "title",
          "subtitle",
          "description",
          "padding",
          "background_color",
          "background_image--id",
          "background_image--url",
          "background_image--alt"
        ]
      }
    },
    {
      "id": "wing_banner",
      "name": "Banner",
      "has_editor": true,
      "has_thumbnail": true,
      "labels": {
        "singular_name": "Slide",
        "image_name": "Background Image"
      },
      "meta_box": {
        "title": "Slide Details",
        "fields": {
          "subtitle": "Subtitle",
          "button_text": "Button Text",
          "button_link": "Button Link"
        }
      },
      "post_columns": {
        "title": "Name",
        "content": "Description"
      },
      "settings": {
        "fields": [
          "background_color"
        ]
      }
    },
    {
      "id": "wing_client",
      "name": "Recent Clients",
      "has_editor": false,
      "has_thumbnail": true,
      "labels": {
        "singular_name": "Client",
        "image_name": "Logo"
      },
      "meta_box": {
        "title": "Client Details",
        "fields": {
          "link": "Link"
        }
      },
      "post_columns": {
        "title": "Name",
        "thumbnail": "Logo"
      },
      "settings": {
        "fields": [
          "title",
          "subtitle",
          "description",
          "n_columns",
          "padding",
          "background_color",
          "background_image--id",
          "background_image--url",
          "background_image--alt"
        ]
      }
    },
    {
      "id": "wing_fact",
      "name": "Fact Numbers",
      "has_editor": false,
      "has_thumbnail": true,
      "labels": {
        "singular_name": "Number",
        "image_name": "Icon"
      },
      "meta_box": {
        "title": "Number Details",
        "fields": {
          "fontawesome_icon_class": "Icon Code",
          "number": "Number"
        }
      },
      "post_columns": {
        "title": "Name",
        "meta": {
          "number": "Number"
        }
      },
      "settings": {
        "fields": [
          "title",
          "subtitle",
          "description",
          "n_columns",
          "padding",
          "background_color",
          "background_image--id",
          "background_image--url",
          "background_image--alt"
        ]
      }
    },
    {
      "id": "wing_faq",
      "name": "FAQs",
      "has_editor": true,
      "has_thumbnail": false,
      "labels": {
        "singular_name": "Question",
        "image_name": ""
      },
      "meta_box": null,
      "post_columns": {
        "title": "Question",
        "content": "Answer"
      },
      "settings": {
        "fields": [
          "title",
          "subtitle",
          "description",
          "padding",
          "background_color",
          "background_image--id",
          "background_image--url",
          "background_image--alt"
        ]
      }
    },
    {
      "id": "wing_product",
      "name": "Our Products",
      "has_editor": true,
      "has_thumbnail": true,
      "labels": {
        "singular_name": "Product",
        "image_name": "Image"
      },
      "meta_box": {
        "title": "Product Details",
        "fields": {
          "button_text": "Button Text",
          "button_link": "Button Link"
        }
      },
      "post_columns": {
        "title": "Name",
        "thumbnail": "Image",
        "content": "Description"
      },
      "settings": {
        "fields": [
          "title",
          "subtitle",
          "description",
          "n_columns",
          "padding",
          "background_color",
          "background_image--id",
          "background_image--url",
          "background_image--alt"
        ]
      }
    },
    {
      "id": "wing_service",
      "name": "Our Services",
      "has_editor": true,
      "has_thumbnail": true,
      "labels": {
        "singular_name": "Service",
        "image_name": "Icon Image"
      },
      "meta_box": {
        "title": "Service Details",
        "fields": {
          "fontawesome_icon_class": "Icon Code",
          "button_text": "Button Text",
          "button_link": "Button Link"
        }
      },
      "post_columns": {
        "title": "Name",
        "content": "Description"
      },
      "settings": {
        "fields": [
          "title",
          "subtitle",
          "description",
          "n_columns",
          "padding",
          "background_color",
          "background_image--id",
          "background_image--url",
          "background_image--alt"
        ]
      }
    },
    {
      "id": "wing_team",
      "name": "Our Team",
      "has_editor": true,
      "has_thumbnail": true,
      "labels": {
        "singular_name": "Member",
        "image_name": "Photo"
      },
      "meta_box": {
        "title": "Member Details",
        "fields": {
          "position": "Position"
        }
      },
      "post_columns": {
        "title": "Name",
        "thumbnail": "Photo",
        "content": "Quote",
        "meta": {
          "position": "Position"
        }
      },
      "settings": {
        "fields": [
          "title",
          "subtitle",
          "description",
          "n_columns",
          "padding",
          "background_color",
          "background_image--id",
          "background_image--url",
          "background_image--alt"
        ]
      }
    },
    {
      "id": "wing_testimonial",
      "name": "Testimonials",
      "has_editor": true,
      "has_thumbnail": true,
      "labels": {
        "singular_name": "Testimonial",
        "image_name": "Photo"
      },
      "meta_box": {
        "title": "Testimonial Details",
        "fields": {
          "company": "Company"
        }
      },
      "post_columns": {
        "title": "Name",
        "thumbnail": "Photo",
        "content": "Quote"
      },
      "settings": {
        "fields": [
          "title",
          "subtitle",
          "description",
          "n_columns",
          "padding",
          "background_color",
          "background_image--id",
          "background_image--url",
          "background_image--alt"
        ]
      }
    }
  ],
  "map": [
    {
      "id": "wing_about_us",
      "name": "About Us"
    },
    {
      "id": "wing_banner",
      "name": "Banner"
    },
    {
      "id": "wing_contact",
      "name": "Contact Us"
    },
    {
      "id": "wing_fact",
      "name": "Fact Numbers"
    },
    {
      "id": "wing_faq",
      "name": "Frequently Asked Questions"
    },
    {
      "id": "wing_product",
      "name": "Our Products"
    },
    {
      "id": "wing_service",
      "name": "Our Services"
    },
    {
      "id": "wing_team",
      "name": "Our Team"
    },
    {
      "id": "wing_client",
      "name": "Recent Clients"
    },
    {
      "id": "wing_testimonial",
      "name": "Testimonials"
    }
  ],
  "items": {
    "wing_banner": [
      {
        "id": 35,
        "key": "wing_banner:0",
        "title": "Welcome to Winter Glow",
        "content": "Lorem ipsum, dolor sit amet consectetur adipisicing elit. Cumque vitae iste doloribus nostrum mollitia. Nemo!",
        "image": 15,
        "meta": {
          "subtitle": "COMPANY PROFILE",
          "button_text": "Learn More",
          "button_link": "#wing-about-us"
        },
        "status": "publish"
      },
      {
        "id": 36,
        "key": "wing_banner:1",
        "title": "Welcome to Winter Glow",
        "content": "Lorem ipsum, dolor sit amet consectetur adipisicing elit. Cumque vitae iste doloribus nostrum mollitia. Nemo!",
        "image": 16,
        "meta": {
          "subtitle": "COMPANY PROFILE",
          "button_text": "Learn More",
          "button_link": "#wing-about-us"
        },
        "status": "publish"
      },
      {
        "id": 37,
        "key": "wing_banner:2",
        "title": "Welcome to Winter Glow",
        "content": "Lorem ipsum, dolor sit amet consectetur adipisicing elit. Cumque vitae iste doloribus nostrum mollitia. Nemo!",
        "image": 17,
        "meta": {
          "subtitle": "COMPANY PROFILE",
          "button_text": "Learn More",
          "button_link": "#wing-about-us"
        },
        "status": "publish"
      }
    ],
    "wing_service": [
      {
        "id": 38,
        "key": "wing_service:0",
        "title": "Dedicated Team",
        "content": "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Voluptatem, beatae quisquam iure cupiditate provident a!",
        "image": 0,
        "meta": {
          "fontawesome_icon_class": "fa-solid fa-user-tie"
        },
        "status": "publish"
      },
      {
        "id": 39,
        "key": "wing_service:1",
        "title": "Customer support",
        "content": "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Voluptatem, beatae quisquam iure cupiditate provident a!",
        "image": 0,
        "meta": {
          "fontawesome_icon_class": "fa-solid fa-headset"
        },
        "status": "publish"
      },
      {
        "id": 40,
        "key": "wing_service:2",
        "title": "Best Quality",
        "content": "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Voluptatem, beatae quisquam iure cupiditate provident a!",
        "image": 0,
        "meta": {
          "fontawesome_icon_class": "fa-solid fa-leaf"
        },
        "status": "publish"
      }
    ],
    "wing_fact": [
      {
        "id": 41,
        "key": "wing_fact:0",
        "title": "Employees",
        "content": "",
        "image": 0,
        "meta": {
          "fontawesome_icon_class": "fa-solid fa-users",
          "number": "5.500"
        },
        "status": "publish"
      },
      {
        "id": 42,
        "key": "wing_fact:1",
        "title": "Completed Projects",
        "content": "",
        "image": 0,
        "meta": {
          "fontawesome_icon_class": "fa-solid fa-briefcase",
          "number": "350"
        },
        "status": "publish"
      },
      {
        "id": 43,
        "key": "wing_fact:2",
        "title": "Awards & Honours",
        "content": "",
        "image": 0,
        "meta": {
          "fontawesome_icon_class": "fa-solid fa-award",
          "number": "125"
        },
        "status": "publish"
      },
      {
        "id": 44,
        "key": "wing_fact:3",
        "title": "Years In Business",
        "content": "",
        "image": 0,
        "meta": {
          "fontawesome_icon_class": "fa-solid fa-globe",
          "number": "25"
        },
        "status": "publish"
      }
    ],
    "wing_product": [
      {
        "id": 45,
        "key": "wing_product:0",
        "title": "Product 3",
        "content": "Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsam exercitationem libero ab a vitae aspernatur.",
        "image": 18,
        "meta": {
          "button_text": "See Details",
          "button_link": "#"
        },
        "status": "publish"
      },
      {
        "id": 46,
        "key": "wing_product:1",
        "title": "Product 2",
        "content": "Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsam exercitationem libero ab a vitae aspernatur.",
        "image": 19,
        "meta": {
          "button_text": "See Details",
          "button_link": "#"
        },
        "status": "publish"
      },
      {
        "id": 47,
        "key": "wing_product:2",
        "title": "Product 1",
        "content": "Lorem ipsum dolor sit, amet consectetur adipisicing elit. Ipsam exercitationem libero ab a vitae aspernatur.",
        "image": 20,
        "meta": {
          "button_text": "See Details",
          "button_link": "#"
        },
        "status": "publish"
      }
    ],
    "wing_testimonial": [
      {
        "id": 48,
        "key": "wing_testimonial:0",
        "title": "Tommy",
        "content": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Animi accusantium optio asperiores nobis voluptatum. Voluptatem voluptas saepe fuga accusantium dolore, natus sit corrupti ipsa, eius, neque delectus libero enim consequatur?",
        "image": 21,
        "meta": {
          "company": "Lorem Company"
        },
        "status": "publish"
      },
      {
        "id": 49,
        "key": "wing_testimonial:1",
        "title": "Bob",
        "content": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Animi accusantium optio asperiores nobis voluptatum. Voluptatem voluptas saepe fuga accusantium dolore, natus sit corrupti ipsa, eius, neque delectus libero enim consequatur?",
        "image": 22,
        "meta": {
          "company": "Lorem Company"
        },
        "status": "publish"
      },
      {
        "id": 50,
        "key": "wing_testimonial:2",
        "title": "Richard",
        "content": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Animi accusantium optio asperiores nobis voluptatum. Voluptatem voluptas saepe fuga accusantium dolore, natus sit corrupti ipsa, eius, neque delectus libero enim consequatur?",
        "image": 23,
        "meta": {
          "company": "Lorem Company"
        },
        "status": "publish"
      },
      {
        "id": 51,
        "key": "wing_testimonial:3",
        "title": "Harry",
        "content": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Animi accusantium optio asperiores nobis voluptatum. Voluptatem voluptas saepe fuga accusantium dolore, natus sit corrupti ipsa, eius, neque delectus libero enim consequatur?",
        "image": 24,
        "meta": {
          "company": "Lorem Company"
        },
        "status": "publish"
      }
    ],
    "wing_team": [
      {
        "id": 52,
        "key": "wing_team:0",
        "title": "Jane Doe",
        "content": "Lorem ipsum dolor sit amet consectetur, adipisicing elit. Perferendis, quidem!",
        "image": 25,
        "meta": {
          "position": "Production Manager"
        },
        "status": "publish"
      },
      {
        "id": 53,
        "key": "wing_team:1",
        "title": "Alice Roe",
        "content": "Lorem ipsum dolor sit amet consectetur, adipisicing elit. Perferendis, quidem!",
        "image": 26,
        "meta": {
          "position": "General Manager"
        },
        "status": "publish"
      },
      {
        "id": 54,
        "key": "wing_team:2",
        "title": "John Doe",
        "content": "Lorem ipsum dolor sit amet consectetur, adipisicing elit. Perferendis, quidem!",
        "image": 27,
        "meta": {
          "position": "Chief Executive Officer"
        },
        "status": "publish"
      }
    ],
    "wing_client": [
      {
        "id": 55,
        "key": "wing_client:0",
        "title": "Client 5",
        "content": "",
        "image": 28,
        "meta": {
          "link": "#"
        },
        "status": "publish"
      },
      {
        "id": 56,
        "key": "wing_client:1",
        "title": "Client 4",
        "content": "",
        "image": 29,
        "meta": {
          "link": "#"
        },
        "status": "publish"
      },
      {
        "id": 57,
        "key": "wing_client:2",
        "title": "Client 3",
        "content": "",
        "image": 30,
        "meta": {
          "link": "#"
        },
        "status": "publish"
      },
      {
        "id": 58,
        "key": "wing_client:3",
        "title": "Client 2",
        "content": "",
        "image": 31,
        "meta": {
          "link": "#"
        },
        "status": "publish"
      },
      {
        "id": 59,
        "key": "wing_client:4",
        "title": "Logoipsum",
        "content": "",
        "image": 32,
        "meta": {
          "link": "#"
        },
        "status": "publish"
      },
      {
        "id": 60,
        "key": "wing_client:5",
        "title": "FD Code Studio",
        "content": "",
        "image": 33,
        "meta": {
          "link": "#"
        },
        "status": "publish"
      },
      {
        "id": 61,
        "key": "wing_client:6",
        "title": "Client 1",
        "content": "",
        "image": 34,
        "meta": {
          "link": "#"
        },
        "status": "publish"
      }
    ],
    "wing_faq": [
      {
        "id": 62,
        "key": "wing_faq:0",
        "title": "Question Item #3",
        "content": "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Voluptatem, beatae quisquam iure cupiditate provident a!",
        "image": 0,
        "meta": {},
        "status": "publish"
      },
      {
        "id": 63,
        "key": "wing_faq:1",
        "title": "Question Item #2",
        "content": "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Voluptatem, beatae quisquam iure cupiditate provident a!",
        "image": 0,
        "meta": {},
        "status": "publish"
      },
      {
        "id": 64,
        "key": "wing_faq:2",
        "title": "Question Item #1",
        "content": "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Voluptatem, beatae quisquam iure cupiditate provident a!",
        "image": 0,
        "meta": {},
        "status": "publish"
      }
    ]
  },
  "media": [
    {
      "id": 4,
      "src": "starter-contents/images/blog-sample.webp",
      "title": "blog-sample.jpg"
    },
    {
      "id": 5,
      "src": "starter-contents/images/site-logo.webp",
      "title": "site-logo.png"
    },
    {
      "id": 13,
      "src": "starter-contents/images/about-us.webp",
      "title": "about-us.jpg"
    },
    {
      "id": 14,
      "src": "starter-contents/images/contact.webp",
      "title": "contact.jpg"
    },
    {
      "id": 15,
      "src": "starter-contents/images/banner-3.webp",
      "title": "banner-3.jpg"
    },
    {
      "id": 16,
      "src": "starter-contents/images/banner-2.webp",
      "title": "banner-2.jpg"
    },
    {
      "id": 17,
      "src": "starter-contents/images/banner-1.webp",
      "title": "banner-1.jpg"
    },
    {
      "id": 18,
      "src": "starter-contents/images/product-3.webp",
      "title": "product-3.jpg"
    },
    {
      "id": 19,
      "src": "starter-contents/images/product-2.webp",
      "title": "product-2.jpg"
    },
    {
      "id": 20,
      "src": "starter-contents/images/product-1.webp",
      "title": "product-1.jpg"
    },
    {
      "id": 21,
      "src": "starter-contents/images/testimonial-4.webp",
      "title": "testimonial-4.jpg"
    },
    {
      "id": 22,
      "src": "starter-contents/images/testimonial-3.webp",
      "title": "testimonial-3.jpg"
    },
    {
      "id": 23,
      "src": "starter-contents/images/testimonial-2.webp",
      "title": "testimonial-2.jpg"
    },
    {
      "id": 24,
      "src": "starter-contents/images/testimonial-1.webp",
      "title": "testimonial-1.jpg"
    },
    {
      "id": 25,
      "src": "starter-contents/images/team-3.webp",
      "title": "team-3.jpg"
    },
    {
      "id": 26,
      "src": "starter-contents/images/team-2.webp",
      "title": "team-2.jpg"
    },
    {
      "id": 27,
      "src": "starter-contents/images/team-1.webp",
      "title": "team-1.jpg"
    },
    {
      "id": 28,
      "src": "starter-contents/images/client-5.webp",
      "title": "client-5.png"
    },
    {
      "id": 29,
      "src": "starter-contents/images/client-4.webp",
      "title": "client-4.png"
    },
    {
      "id": 30,
      "src": "starter-contents/images/client-3.webp",
      "title": "client-3.png"
    },
    {
      "id": 31,
      "src": "starter-contents/images/client-2.webp",
      "title": "client-2.png"
    },
    {
      "id": 32,
      "src": "starter-contents/images/client-6.webp",
      "title": "client-6.png"
    },
    {
      "id": 33,
      "src": "starter-contents/images/client-fdcodestudio.webp",
      "title": "client-fdcodestudio.png"
    },
    {
      "id": 34,
      "src": "starter-contents/images/client-1.webp",
      "title": "client-1.png"
    }
  ],
  "menu": [
    {
      "id": 6,
      "key": "menu:home",
      "title": "Home",
      "url": "index.html#"
    },
    {
      "id": 7,
      "key": "menu:service",
      "title": "Service",
      "url": "index.html#wing-service"
    },
    {
      "id": 8,
      "key": "menu:product",
      "title": "Product",
      "url": "index.html#wing-product"
    },
    {
      "id": 9,
      "key": "menu:testimonial",
      "title": "Testimonial",
      "url": "index.html#wing-testimonial"
    },
    {
      "id": 10,
      "key": "menu:team",
      "title": "Team",
      "url": "index.html#wing-team"
    },
    {
      "id": 11,
      "key": "menu:client",
      "title": "Client",
      "url": "index.html#wing-client"
    },
    {
      "id": 12,
      "key": "menu:blog",
      "title": "Blog",
      "url": "blog.html"
    }
  ],
  "pages": [
    {
      "id": 2,
      "key": "page:home",
      "title": "Home",
      "content": "",
      "image": 0,
      "meta": {},
      "status": "publish"
    },
    {
      "id": 3,
      "key": "page:blog",
      "title": "Blog",
      "content": "",
      "image": 0,
      "meta": {},
      "status": "publish"
    }
  ],
  "posts": [
    {
      "id": 1,
      "key": "",
      "title": "Hello world!",
      "content": "Welcome to WordPress. This is your first post. Edit or delete it, then start writing!",
      "image": 4,
      "meta": {},
      "status": "publish"
    }
  ],
  "comments": [
    {
      "id": 1,
      "post": 1,
      "author": "A WordPress Commenter",
      "content": "Hi, this is a comment. To get started with moderating, editing, and deleting comments, please visit the Comments screen in the dashboard. Commenter avatars come from Gravatar.",
      "status": "approved",
      "parent": 0
    }
  ],
  "site": {
    "title": "Winter Glow",
    "tagline": "Just another WordPress site",
    "icon": ""
  },
  "license": null
};
const BLOG_BACKGROUND = "assets/images/blog.webp";
