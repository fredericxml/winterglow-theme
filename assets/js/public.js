'use strict';
const params = new URLSearchParams(location.search);
if (params.has('customizer')) {
    try {
        const draft = JSON.parse(sessionStorage.getItem('winterglow-customizer-preview'));
        if (draft) {
            state.mods = draft.mods;
            state.site = draft.site;
        }
    }
    catch (_) { }
}
const route = document.body.dataset.page || 'home';
const post = state.posts.find(p => p.id === Number(params.get('id') || 1) && p.status === 'publish');
const page = state.pages.find(p => p.id === Number(params.get('id')) && p.status === 'publish');
const safe = licenseActive();
const home = route === 'home';
const baseLink = (url) => safeUrl(url).startsWith('#') && !home ? 'index.html' + safeUrl(url) : safeUrl(url);
function style(o) { return Object.entries(o).filter(([, v]) => v !== '' && v != null && v !== 'px' && v !== 'url()').map(([k, v]) => `${k}:${v};`).join(''); }
function bg(url) { return url ? `url('${String(url).replace(/['\n\r]/g, '')}')` : ''; }
function navbar() {
    const logo = img(mod('custom_logo'), 'd-inline-block align-text-top', state.site.title).replace('<img ', '<img height="30" ');
    const roots = [], stack = [];
    for (const entry of state.menu) {
        const node = { ...entry, children: [] };
        const depth = Math.min(Math.max(0, +entry.depth || 0), stack.length);
        stack.length = depth;
        if (depth)
            stack[depth - 1].children.push(node);
        else
            roots.push(node);
        stack.push(node);
    }
    const render = (nodes, nested = false) => nodes.map(m => `<li class="${nested ? '' : 'nav-item '}${m.children.length ? 'dropdown menu-item-has-children' : ''}"><a class="${nested ? 'dropdown-item' : 'nav-link'} ${m.children.length ? 'dropdown-toggle' : ''}" href="${esc(baseLink(m.url))}" ${m.children.length ? 'data-bs-toggle="dropdown" aria-expanded="false"' : ''}>${esc(m.title)}</a>${m.children.length ? `<ul class="dropdown-menu">${render(m.children, true)}</ul>` : ''}</li>`).join('');
    const list = render(roots);
    return `<nav class="navbar navbar-expand-lg navbar-light bg-light shadow-sm ${mod('wing_navbar_fixed') ? 'fixed-top' : ''} ${home && mod('wing_navbar_transparent') ? 'navbar-transparent' : ''}"><div class="container"><a href="index.html" class="navbar-brand">${logo}${mod('header_text') || !logo ? `<span class="ms-1">${esc(state.site.title)}</span>` : ''}</a><button class="navbar-toggler" type="button" data-bs-toggle="offcanvas" data-bs-target="#offcanvasNavbar" aria-controls="offcanvasNavbar"><div class="navbar-toggler-bar"></div><div class="navbar-toggler-bar"></div><div class="navbar-toggler-bar"></div></button><div class="offcanvas offcanvas-start" tabindex="-1" id="offcanvasNavbar" aria-labelledby="offcanvasNavbarLabel"><div class="offcanvas-header"><h5 class="offcanvas-title invisible" id="offcanvasNavbarLabel">Offcanvas</h5><button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button></div><div class="offcanvas-body"><ul class="navbar-nav justify-content-end flex-wrap flex-grow-1">${list}</ul>${mod('wing_navbar_button--show_button') ? `<div class="d-flex pt-4 pt-lg-0 ps-lg-3"><a href="${esc(baseLink(mod('wing_navbar_button--link', '#wing-contact')))}" class="navbar-button btn">${esc(mod('wing_navbar_button--text', 'Contact Us'))}</a></div>` : ''}</div></div></div></nav>`;
}
function footer() {
    const top = state.settings.scroll_to_top_button, wa = state.settings.wa_chat_button;
    const copyright = (safe && mod('wing_copyright_text')) || `${new Date().getFullYear()} Winter Glow. All Rights Reserved. Designed by <a href="#" data-info="Original theme author: FD Code Studio">FD Code Studio</a>.`;
    return `${top.show_button ? `<a href="#" class="footer-btn to-top-btn" style="${esc(style({ width: top.size ? top.size + 'px' : '', height: top.size ? top.size + 'px' : '', bottom: top.position ? top.position + 'px' : '' }))}"><img class="w-100" src="assets/images/top-arrow.svg" alt="To Top Button"></a>` : ''}${wa.show_button || !safe ? `<a href="#!" data-wa class="footer-btn wa-chat-btn" style="${esc(style({ width: wa.size ? wa.size + 'px' : '', bottom: wa.position ? wa.position + 'px' : '' }))}"><img class="w-100" src="assets/images/whatsapp.svg" alt="WhatsApp Chat Button"></a>` : ''}<footer><div class="container text-center">&copy; ${safe && mod('wing_copyright_text') ? esc(copyright) : copyright}</div></footer>${params.has('preview') ? '' : `<a class="demo-admin-link" href="${loggedIn() ? 'admin.html' : 'wp-login.html'}">${loggedIn() ? 'Dashboard' : 'Admin demo'}</a>`}`;
}
function rich(value) {
    const box = document.createElement('template');
    box.innerHTML = String(value ?? '');
    const allowed = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'A', 'IMG', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'CODE', 'PRE']);
    for (const element of [...box.content.querySelectorAll('*')]) {
        if (!allowed.has(element.tagName)) {
            element.replaceWith(document.createTextNode(element.textContent));
            continue;
        }
        for (const attribute of [...element.attributes]) {
            const name = attribute.name;
            if (element.tagName === 'A' && name === 'href')
                element.setAttribute(name, safeUrl(attribute.value));
            else if (element.tagName === 'IMG' && name === 'src' && (/^(?:starter-contents\/images\/|assets\/images\/|data:image\/(?:webp|png|jpeg);base64,)/.test(attribute.value)))
                continue;
            else if (element.tagName === 'IMG' && name === 'alt')
                continue;
            else
                element.removeAttribute(name);
        }
    }
    return box.innerHTML.replace(/\n/g, '<br>');
}
const sectionStyle = (s, image = true) => style({ 'padding-top': s.padding ? s.padding + 'px' : '', 'padding-bottom': s.padding ? s.padding + 'px' : '', 'background-color': s.background_color, 'background-image': image ? bg(mediaSrc(s['background_image--id']) || s['background_image--url']) : '' });
const titles = s => `<p class="section-subtitle">${esc(s.subtitle)}</p><h2 class="section-title">${esc(s.title)}</h2><p class="section-description">${esc(s.description)}</p>`;
const count = (s, d) => [1, 2, 3, 4].includes(+s.n_columns) ? +s.n_columns : d;
const icon = (p, cls) => img(p.image, cls, p.title) || `<i class="${cls} ${esc(p.meta?.fontawesome_icon_class)}"></i>`;
function card(p, id) {
    const m = p.meta || {}, title = esc(p.title), content = rich(p.content);
    switch (id) {
        case 'wing_service': return `<div class="service-card">${icon(p, 'service-icon')}<h3 class="service-name">${title}</h3><p class="service-description">${content}</p></div>`;
        case 'wing_fact': return `<div class="fact-card">${icon(p, 'fact-icon')}<p class="fact-number">${esc(m.number)}</p><h3 class="fact-name">${title}</h3></div>`;
        case 'wing_product': return `<div class="product-card">${img(p.image, 'product-image', p.title)}<h3 class="product-name">${title}</h3><p class="product-description">${content}</p>${m.button_text ? `<a class="product-button btn" href="${esc(safeUrl(m.button_link))}">${esc(m.button_text)}</a>` : ''}</div>`;
        case 'wing_team': return `<div class="team-card">${img(p.image, 'team-photo', p.title)}<h3 class="team-name">${title}</h3><p class="team-position">${esc(m.position)}</p><p class="team-quote">${content}</p></div>`;
        case 'wing_client': return `<a class="client-card" href="${esc(safeUrl(m.link))}"><h3 class="visually-hidden">${title}</h3>${img(p.image, 'client-logo', p.title)}</a>`;
    }
}
function section(id) {
    if (!active(id))
        return '';
    const s = state.sections[id] || {}, rows = items(id), dom = id.replaceAll('_', '-');
    if (id === 'wing_banner')
        return `<header id="wing-banner"><div id="banner-slider" class="splide" aria-label="Banner Slider"><div class="splide__track"><ul class="splide__list text-center">${rows.map(p => `<li class="splide__slide" style="${esc(style({ 'background-color': s.background_color, 'background-image': bg(mediaSrc(p.image)) }))}"><div class="overlay"></div><div class="container"><p class="banner-subtitle">${esc(p.meta?.subtitle)}</p><h2 class="banner-title">${esc(p.title)}</h2><p class="banner-description">${rich(p.content)}</p><a href="${esc(safeUrl(p.meta?.button_link))}" class="banner-button btn">${esc(p.meta?.button_text)}</a></div></li>`).join('')}</ul></div></div></header>`;
    if (id === 'wing_about_us')
        return `<section id="${dom}" class="section" style="${esc(sectionStyle(s))}"><div class="container text-center text-lg-start"><div class="row align-items-center"><div class="col-lg">${img(s['image--id'], 'about-us-image')}</div><div class="col-lg"><p class="section-subtitle">${esc(s.subtitle)}</p><h2 class="section-title mb-4">${esc(s.title)}</h2><p class="about-us-description">${esc(s.description)}</p></div></div></div></section>`;
    if (id === 'wing_contact')
        return `<section id="${dom}" class="section" style="${esc(sectionStyle(s, false))}"><div class="overlay" style="${esc(style({ 'background-image': bg(mediaSrc(s['background_image--id'])) }))}"></div><div class="container text-center"><div class="row"><div class="col-md text-md-end d-md-flex align-items-end justify-content-end mb-4 mb-md-0"><div><p class="section-subtitle">${esc(s.subtitle)}</p><h2 class="section-title mb-0">${esc(s.title)}</h2></div></div><div class="col-md text-md-start"><p class="contact-description">${esc(s.description)}</p></div></div></div></section>`;
    let body = '';
    if (id === 'wing_testimonial')
        body = `<div id="testimonial-slider" data-column="${count(s, 3)}" class="splide" aria-label="Testimonial Slider"><div class="splide__track"><ul class="splide__list">${rows.map(p => `<li class="splide__slide"><div class="testimonial-card">${img(p.image, 'testimonial-photo', p.title)}<p class="testimonial-quote">${rich(p.content)}</p><h3 class="testimonial-name">${esc(p.title)}</h3><p class="testimonial-company">${esc(p.meta?.company)}</p></div></li>`).join('')}</ul></div></div>`;
    else if (id === 'wing_faq')
        body = `<div class="accordion accordion-flush text-start" id="wing-faq-accordion">${rows.map((p, i) => `<div class="accordion-item"><h3 class="accordion-header" id="flush-heading-${i + 1}"><button class="accordion-button ${i ? 'collapsed' : ''}" type="button" data-bs-toggle="collapse" data-bs-target="#flush-collapse-${i + 1}" aria-expanded="${!i}" aria-controls="flush-collapse-${i + 1}">${esc(p.title)}</button></h3><div id="flush-collapse-${i + 1}" class="accordion-collapse collapse ${i ? '' : 'show'}" aria-labelledby="flush-heading-${i + 1}" data-bs-parent="#wing-faq-accordion"><div class="accordion-body">${rich(p.content)}</div></div></div>`).join('')}</div>`;
    else {
        const n = count(s, ['wing_fact', 'wing_client'].includes(id) ? 4 : 3);
        body = `<div class="grid ${id === 'wing_client' ? 'align-items-center' : ''} excess-${rows.length % n}">${rows.map(p => `<div class="${id === 'wing_client' ? 'g-col-6' : 'g-col-12 g-col-md-6'} g-col-lg-${12 / n}">${card(p, id)}</div>`).join('')}</div>`;
    }
    return `<section id="${dom}" class="section" style="${esc(sectionStyle(s))}"><div class="container text-center">${titles(s)}${body}</div></section>`;
}
function crumb(title, single = false) { return `<nav class="breadcrumb-wrapper shadow-sm" aria-label="breadcrumb"><div class="container"><ol class="breadcrumb mb-0"><li class="breadcrumb-item"><a href="index.html">Home</a></li>${single ? '<li class="breadcrumb-item"><a href="blog.html">Blog</a></li>' : ''}<li class="breadcrumb-item active" aria-current="page">${esc(title)}</li></ol></div></nav>`; }
function hero(title, src) { return `<header style="background-image:${esc(bg(src))}"><div class="overlay"></div><div class="container position-relative"><h1>${esc(title)}</h1></div></header>`; }
function comments(p) {
    const list = state.comments.filter(c => c.post === p.id && c.status === 'approved');
    const identity = loggedIn() ? '' : `<p><label for="comment-author">Name *</label><input id="comment-author" class="form-control" name="author" required></p><p><label for="comment-email">Email *</label><input id="comment-email" class="form-control" name="email" type="email" placeholder="demo@example.com" required></p><p><label for="comment-url">Website</label><input id="comment-url" class="form-control" name="website" type="url"></p>`;
    return `<div id="comments" class="comments-area"><h2 class="visually-hidden">Reader Interactions</h2><h3 class="comments-title"><i class="fa-regular fa-comment-dots"></i> ${list.length} Comment${list.length === 1 ? '' : 's'}</h3><div id="respond"><h3 class="comment-reply-title">Leave a Reply <a id="cancel-reply" href="#respond" hidden>Cancel reply</a></h3><form id="comment-form" class="comment-form"><input type="hidden" name="parent" value="0">${identity}<p><label for="comment-content">Comment</label><textarea id="comment-content" class="form-control" name="content" rows="5" required></textarea></p>${loggedIn() ? '' : `<p class="comment-form-cookies-consent"><input type="checkbox" id="remember-comment"><label for="remember-comment">Save my display name in this browser for the next time I comment.</label></p>`}<p><button class="btn submit">Post Comment</button></p></form></div><ol class="comment-list">${list.map(c => `<li style="margin-left:${c.parent ? 30 : 0}px"><article class="comment-body"><div class="comment-header"><cite>${esc(c.author)}</cite></div><div class="comment-content"><p>${esc(c.content)}</p></div><div class="comment-footer"><a href="#respond" data-reply="${c.id}">Reply</a></div></article></li>`).join('')}</ol></div>`;
}
function notFound() { return `<main class="not-found" style="padding:5rem 0"><div class="container text-center"><p style="font-size:5rem;color:var(--wing-primary)">404</p><h1>Page Not Found</h1><p>We’re unable to find the page you’re looking for…</p><a class="btn" href="index.html">Home</a></div></main>`; }
let content = '';
if (home)
    content = `<main><h1 id="hero-title" class="visually-hidden">${esc(state.site.tagline)}</h1>${['wing_banner', 'wing_about_us', 'wing_service', 'wing_fact', 'wing_product', 'wing_testimonial', 'wing_team', 'wing_client', 'wing_faq', 'wing_contact'].map(section).join('')}</main>`;
else if (route === 'blog')
    content = `<main>${hero('Blog', BLOG_BACKGROUND)}${crumb('Blog')}<main class="container text-center"><div class="grid">${state.posts.filter(p => p.status === 'publish').map(p => `<div class="g-col-12 g-col-md-6 g-col-lg-4"><a href="post.html?id=${p.id}" class="blog-card">${img(p.image, 'blog-image', p.title)}<h2 class="blog-title">${esc(p.title)}</h2></a></div>`).join('')}</div></main></main>`;
else if (route === 'post' && post)
    content = `<main><article id="post-${post.id}">${hero(post.title, mediaSrc(post.image))}${crumb(post.title, true)}<main class="container"><div class="entry-content"><p>${rich(post.content)}</p></div><div class="post-navigation">${state.posts.filter(p => p.status === 'publish' && p.id !== post.id).slice(0, 2).map(p => `<a href="post.html?id=${p.id}">${esc(p.title)}</a>`).join(' ')}</div>${comments(post)}</main></article></main>`;
else if (route === 'page' && page)
    content = `<article id="post-${page.id}"><div class="container"><h1 class="entry-title">${esc(page.title)}</h1><div class="entry-content">${rich(page.content)}</div></div></article>`;
else
    content = notFound();
document.title = (home ? '' : ((route === 'post' ? post?.title : route === 'page' ? page?.title : route === 'blog' ? 'Blog' : null) || 'Page Not Found') + ' • ') + state.site.title;
document.body.classList.add(home ? 'home' : route === 'post' ? 'single' : route);
if (state.site.icon && mediaSrc(state.site.icon)) {
    const favicon = document.createElement('link');
    favicon.rel = 'icon';
    favicon.href = mediaSrc(state.site.icon);
    document.head.append(favicon);
}
for (const [css, key, def] of [['--wing-primary', 'wing_theme_color_primary', '#0d6efd'], ['--wing-secondary', 'wing_theme_color_secondary', '#0dcaf0'], ['--wing-bg-light', 'wing_theme_color_background', '#e7f1ff']])
    document.documentElement.style.setProperty(css, mod(key, def));
document.body.innerHTML = navbar() + content + footer();
if (!safe) {
    document.body.classList.add('inactive-theme');
    document.querySelectorAll('#banner-slider .splide__slide').forEach(slide => { slide.style.setProperty('--inactive-banner', slide.style.backgroundImage); slide.style.backgroundImage = 'none'; });
    const d = document.createElement('div');
    d.className = 'inactive-dialog';
    d.innerHTML = '<div><h2>Theme is Inactive <button aria-label="Close">×</button></h2><p>Lisensi template website ini belum diaktivasi/telah berakhir!</p><p>Silahkan lakukan aktivasi/perpanjangan lisensi untuk mengaktifkan kembali website Anda.</p><p><a href="admin.html?view=license">Aktivasi Lisensi</a></p></div>';
    document.body.append(d);
    d.querySelector('button').onclick = () => d.hidden = true;
}
document.addEventListener('click', e => { const a = e.target.closest('[data-wa],[data-info],[data-reply]'); if (!a)
    return; if (a.hasAttribute('data-reply')) {
    document.querySelector('[name=parent]').value = a.dataset.reply;
    document.querySelector('#cancel-reply').hidden = false;
    document.querySelector('[name=content]').focus();
    return;
} e.preventDefault(); if (a.hasAttribute('data-wa') && !safe) {
    document.querySelector('.inactive-dialog').hidden = false;
    return;
} const wa = state.settings.wa_chat_button; alert(a.dataset.info || `WhatsApp demo — no message is sent.\nNumber: ${wa.number || 'Not configured'}\nMessage: ${wa.message || ''}`); });
document.getElementById('comment-form')?.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target); if (!loggedIn()) {
    if (document.querySelector('#remember-comment')?.checked)
        localStorage.setItem('winterglow-demo-comment-name', String(f.get('author')));
    else
        localStorage.removeItem('winterglow-demo-comment-name');
} state.comments.push({ id: nextId(), post: post.id, author: loggedIn() ? 'admin' : f.get('author'), content: f.get('content'), parent: +f.get('parent'), status: loggedIn() ? 'approved' : 'pending' }); if (saveState()) {
    alert(loggedIn() ? 'Comment posted.' : 'Your comment is awaiting moderation.');
    location.reload();
} });
if (location.hash)
    requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
const commentAuthor = document.querySelector('#comment-author');
if (commentAuthor)
    commentAuthor.value = localStorage.getItem('winterglow-demo-comment-name') || '';
document.querySelector('#cancel-reply')?.addEventListener('click', e => { e.preventDefault(); document.querySelector('[name=parent]').value = '0'; e.target.hidden = true; });
