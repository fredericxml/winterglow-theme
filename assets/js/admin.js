'use strict';
const q = new URLSearchParams(location.search);
const view = q.get('view') || 'dashboard';
const type = q.get('type') || '';
const id = Number(q.get('id') || 0);
const url = (v, t = '', i = 0) => `admin.html?view=${encodeURIComponent(v)}${t ? '&type=' + encodeURIComponent(t) : ''}${i ? '&id=' + i : ''}`;
const link = (label, v, t = '', i = 0) => `<a href="${url(v, t, i)}">${esc(label)}</a>`;
function start() {
    if (view === 'customize') {
        customize();
        return;
    }
    document.body.innerHTML = `<header class="admin-top"><button class="mobile-toggle" aria-label="Toggle menu">☰</button><a href="${url('dashboard')}" aria-label="WordPress dashboard"><i class="fa-brands fa-wordpress" style="font-size:20px"></i></a><a href="index.html" class="site"><i class="fa-solid fa-house"></i> ${esc(state.site.title)}</a><a href="index.html">Visit Site</a><a href="${url('edit', 'post')}">＋ New</a><span class="spacer"></span><span>Howdy, admin</span><a href="#" id="logout">Log Out</a></header><aside class="admin-sidebar">${sidebar()}</aside><main class="admin-main"><div class="wrap" id="content">${trialNotice()}<div id="screen"></div></div></main>`;
    document.querySelector('#logout').onclick = e => { e.preventDefault(); sessionStorage.removeItem(SESSION_KEY); localStorage.removeItem(SESSION_KEY); location.href = 'wp-login.html'; };
    document.querySelector('.mobile-toggle').onclick = () => document.querySelector('.admin-sidebar').classList.toggle('open');
    const handlers = { dashboard, welcome, settings, importer, license, section: sectionSettings, list: listScreen, edit: editScreen, media: mediaScreen, menus: menuScreen, comments: commentsScreen, appearance: appearanceScreen };
    (handlers[view] || dashboard)();
}
function trialNotice() { return !state.license && licenseActive() ? `<div class="notice">PENTING: Template Anda sedang berada pada masa trial yang akan berakhir dalam ${trialDays()} hari. ${link('Aktivasi Lisensi', 'license')}</div>` : !licenseActive() ? `<div class="notice error">Lisensi template website ini tidak aktif. ${link('Aktivasi Lisensi', 'license')}</div>` : ''; }
function sidebar() {
    const main = (name, icon, v, t = '', selected = view === v && (!t || type === t)) => `<a class="${selected ? 'selected' : ''}" href="${url(v, t)}"><i class="fa-solid ${icon}"></i>${esc(name)}</a>`;
    const sub = (entries) => `<div class="sub">${entries.map(([name, v, t = '']) => `<a class="${view === v && (!t || t === type) ? 'current' : ''}" href="${url(v, t)}">${esc(name)}</a>`).join('')}</div>`;
    let out = main('Dashboard', 'fa-gauge', 'dashboard') + main('Posts', 'fa-thumbtack', 'list', 'post', type === 'post') + (type === 'post' ? sub([['All Posts', 'list', 'post'], ['Add New', 'edit', 'post']]) : '') + main('Media', 'fa-photo-film', 'media') + main('Pages', 'fa-file', 'list', 'page', type === 'page') + (type === 'page' ? sub([['All Pages', 'list', 'page'], ['Add New', 'edit', 'page']]) : '') + main('Comments', 'fa-comment', 'comments') + '<div class="separator"></div>';
    const wing = ['welcome', 'settings', 'importer', 'license'].includes(view);
    out += main('Winter Glow', 'fa-gauge', 'welcome', '', wing) + (wing ? sub([['Winter Glow', 'welcome'], ['Starter Contents', 'importer'], ['Settings', 'settings'], ['License', 'license']]) : '');
    for (const c of ['wing_banner', 'wing_about_us', 'wing_contact', 'wing_client', 'wing_fact', 'wing_faq', 'wing_product', 'wing_service', 'wing_team', 'wing_testimonial'].map(cfg).filter(c => c && active(c.id))) {
        const isPage = !c.labels;
        const sel = type === c.id;
        out += main(c.name, 'fa-folder-open', isPage ? 'section' : 'list', c.id, sel);
        if (sel && !isPage)
            out += sub([[c.name, 'list', c.id], ['New ' + c.labels.singular_name, 'edit', c.id], ['Settings', 'section', c.id]]);
    }
    out += '<div class="separator"></div>' + main('Appearance', 'fa-paintbrush', 'appearance', '', ['appearance', 'menus', 'customize'].includes(view));
    if (['appearance', 'menus', 'customize'].includes(view))
        out += sub([['Themes', 'appearance'], ['Customize', 'customize'], ['Menus', 'menus']]);
    return out;
}
function screen(html) { document.getElementById('screen').innerHTML = html; }
function title(text, extra = '') { return `<div class="section-title-line"><h1>${esc(text)}</h1>${extra}</div>`; }
function panel(label, content) { return `<section class="panel"><h2>${esc(label)}</h2><div class="panel-body">${content}</div></section>`; }
function notice(text, err = false) { const node = document.createElement('div'); node.className = 'notice ' + (err ? 'error' : 'success'); node.innerHTML = `<button type="button" class="dismiss" aria-label="Dismiss">×</button>${esc(text)}`; document.getElementById('screen').prepend(node); node.querySelector('button').onclick = () => node.remove(); }
function table(rows) { return `<table class="form-table">${rows.map(([label, field]) => `<tr><th>${esc(label)}</th><td>${field}</td></tr>`).join('')}</table>`; }
const input = (name, val = '', kind = 'text', cls = 'regular-text', attrs = '') => `<input type="${kind}" class="${cls}" name="${esc(name)}" value="${esc(val)}" ${attrs}>`;
const check = (name, on, label) => `<label><input type="checkbox" name="${esc(name)}" ${on ? 'checked' : ''}>${esc(label)}</label>`;
const area = (name, val = '', rows = 5) => `<textarea class="regular-text code" name="${esc(name)}" rows="${rows}">${esc(val)}</textarea>`;
const select = (name, val, opts) => `<select name="${esc(name)}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val ?? '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
const saveButton = (label = 'Save Changes') => `<p class="submit"><button class="button-primary" type="submit">${esc(label)}</button></p>`;
function form(html, handler, button = 'Save Changes') { screen(`<form id="edit-form">${html}${button ? saveButton(button) : ''}</form>`); document.getElementById('edit-form').onsubmit = e => { e.preventDefault(); handler(new FormData(e.target), e.target); }; wireMedia(); wireIcons(); }
function dashboard() { screen(title('Dashboard') + `<div class="panel"><div class="panel-body"><h2>Welcome to WordPress!</h2><p>Customize your site or manage its content.</p><a class="button-primary" href="${url('customize')}">Customize Your Site</a> <a class="button" href="index.html">Visit Site</a></div></div><div class="dashboard-grid">${panel('At a Glance', `<p>${link(state.posts.length + ' Post', 'list', 'post')} · ${link(state.pages.length + ' Pages', 'list', 'page')} · ${link(state.comments.length + ' Comments', 'comments')}</p><p>Theme: Winter Glow</p>`)}${panel('Activity', `<p>Recently Published</p>${state.posts.map(p => `<p>${link(p.title, 'edit', 'post', p.id)}</p>`).join('')}`)}${panel('Quick Draft', '<form id="quick"><p><label>Title<br><input name="title" style="width:100%" required></label></p><label>Content<textarea name="content" rows="4" placeholder="What’s on your mind?"></textarea></label><p><button class="button-primary">Save Draft</button></p></form>')}${panel('Winter Glow', `<p>${link('Theme Settings', 'settings')}</p><p>${link('Starter Contents', 'importer')}</p><p>${link('License', 'license')}</p>`)}</div>`); document.querySelector('#quick').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); state.posts.push({ id: nextId(), title: f.get('title'), content: f.get('content'), status: 'draft', image: 0, meta: {} }); if (saveState()) {
    e.target.reset();
    notice('Draft saved.');
} }; }
function welcome() { screen(title('Selamat Datang di Winter Glow!') + '<p>Terima kasih! Kami akan selalu berkomitmen untuk memenuhi kebutuhan website profil perusahaan Anda melalui template Winter Glow. Untuk itu, kami sangat berharap Anda dapat meluangkan sedikit waktu untuk mengisi formulir feedback pengguna dan bergabung dalam grup diskusi Telegram melalui link di bawah ini agar kami dapat memberikan template dengan fitur terbaik KHUSUS UNTUK ANDA! :)</p>' + table([['Feedback', '<a href="#" id="feedback">Link</a>']])); document.querySelector('#feedback').onclick = e => { e.preventDefault(); alert('Feedback submission is not connected to a live service in this demo.'); }; }
function settings() { const s = state.settings; const footer = (key, prefix, wa = false) => { const x = s[key]; return `<div class="inner-row">${check(prefix, x.show_button, 'Tampilkan tombol')}</div>${wa ? `<div class="inner-row"><label>Nomor WhatsApp</label>${input(prefix + '_number', x.number)}</div><div class="inner-row"><label>Pesan default</label>${area(prefix + '_message', x.message)}</div>` : ''}<div class="inner-row"><label>Ukuran tombol</label>${input(prefix + '_size', x.size, 'number', 'small-text', 'min="0"')} px</div><div class="inner-row"><label>Posisi tombol</label>${input(prefix + '_position', x.position, 'number', 'small-text', 'min="0"')} px</div>`; }; form(`<div class="wing setting-page">${title('Theme Settings')}<h2>Sections</h2>${table(state.map.map(c => [c.name, check(c.id, s.sections[c.id], 'Tampilkan section')]))}<h2>Footer</h2>${table([['Scroll To Top Button', footer('scroll_to_top_button', 'top')], ['WhatsApp Chat Button', footer('wa_chat_button', 'wa', true)]])}</div>`, f => { for (const c of state.map)
    s.sections[c.id] = f.has(c.id); for (const [key, prefix] of [['scroll_to_top_button', 'top'], ['wa_chat_button', 'wa']]) {
    const x = s[key];
    x.show_button = f.has(prefix);
    x.size = f.get(prefix + '_size');
    x.position = f.get(prefix + '_position');
    if (prefix === 'wa') {
        x.number = f.get('wa_number');
        x.message = f.get('wa_message');
    }
} if (saveState()) {
    document.querySelector('.admin-sidebar').innerHTML = sidebar();
    notice('Settings saved.');
} }); }
function importer() { form(title('Impor Konten Demo') + '<p>Hanya di template Winter Glow, Anda tidak perlu memikirkan konten demo karena semua konten demo akan secara otomatis diimport ke website Anda! Dengan begitu, Anda bisa langsung mengubah konten-konten di website dengan sangat mudah.</p><p>Meskipun konten demo diimpor secara otomatis ketika template diinstal pertama kali, Anda mungkin perlu mengimpor kembali konten demo karena hal tertentu (misalnya semua konten terhapus secara tidak sengaja).</p><p>Jika itu terjadi, Anda dapat mengimpor kembali konten tersebut. Namun perlu <b>diperhatikan</b> bahwa jika Anda sudah pernah mengupdate konten Anda sebelumnya, proses ini dapat <b>mengatur ulang</b> pengaturan tema. Konten demo yang masih dikenali akan digunakan kembali, dan konten demo yang hilang akan dibuat ulang. Tekan tombol <b>Import Sekarang</b> untuk memulai proses impor.</p><p>NB: Setelah tombol ditekan, proses impor akan langsung berjalan.</p>', () => { restoreDemo(); document.querySelector('.admin-sidebar').innerHTML = sidebar(); notice('Demo content imported successfully.'); }, 'Impor Sekarang'); }
function license() {
    const l = state.license;
    const info = l ? title('Informasi Lisensi') + '<p>Terima kasih atas kepercayaan Anda pada Winter Glow, semoga Anda menyukai template ini! :)</p>' + table([['Status lisensi', esc(l.status === 'active' ? 'Active' : 'Expired')], ['Tanggal jatuh tempo', esc(l.status === 'active' ? 'Seumur Hidup' : '01 January 2022')], ['License key', esc(l.key)], ['Email', 'demo@example.com']]) : '';
    const hint = '<div class="notice">Local demo only. Use <b>DEMO-WINTERGLOW</b> for an active license, or <b>DEMO-EXPIRED</b> to preview the inactive state. No licensing server is contacted.</div>';
    if (l?.status === 'active') {
        screen(info + hint + '<p><button class="button" id="trial">Reset demo license</button></p>');
        document.querySelector('#trial').onclick = () => { state.license = null; state.installedAt = Date.now(); saveState(); location.reload(); };
        return;
    }
    form(info + title(l ? 'Ganti Lisensi' : 'Aktivasi Lisensi') + '<p>Silahkan masukkan lisensi untuk melakukan aktivasi.</p>' + hint + table([['License Key', input('key', '', 'text', 'regular-text', 'required')]]), f => { const key = f.get('key').trim(); if (!['DEMO-WINTERGLOW', 'DEMO-EXPIRED'].includes(key)) {
        notice('License activation failed. Invalid demo license key.', true);
        return;
    } state.license = { key, status: key === 'DEMO-WINTERGLOW' ? 'active' : 'expired' }; if (saveState())
        location.reload(); }, 'Activate license');
}
function imagePicker(name, val, label = 'Upload image', remove = 'Remove image') { return `<div class="image-picker" data-picker><input type="hidden" name="${esc(name)}" value="${esc(val || '')}"><button type="button" class="button choose-media">${esc(label)}</button><a href="#" class="remove-media" ${val ? '' : 'hidden'}>${esc(remove)}</a><img class="media-preview" ${val ? `src="${esc(mediaSrc(val))}"` : 'hidden'} alt=""></div>`; }
function iconPicker(name, val) { return `<div class="howl-iconpicker" data-icons><input type="hidden" name="${esc(name)}" value="${esc(val)}"><button type="button" class="button choose-icon">Select icon</button><a class="howl-remove" href="#">Remove icon</a><i class="${esc(val)}"></i></div>`; }
function sectionSettings() {
    const c = cfg(type);
    if (!c || !active(type)) {
        screen(title('Section unavailable') + '<p>Enable the section from Theme Settings.</p>');
        return;
    }
    const s = state.sections[type] || {}, fields = c.settings.fields;
    const map = { title: 'Title', subtitle: 'Subtitle', description: 'Description', n_columns: 'Number of Columns', padding: 'Padding', background_color: 'Background Color', 'image--id': 'Image', 'background_image--id': 'Background Image' };
    const field = k => { if (k.endsWith('--id'))
        return imagePicker(k, s[k]); if (k === 'description')
        return area(k, s[k], 15); if (k === 'n_columns')
        return select(k, s[k], [['', 'Default'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']]); if (k === 'padding')
        return input(k, s[k], 'number', 'small-text', 'min="0"') + ' px'; if (k === 'background_color')
        return input(k, s[k] || '#ffffff', 'color', 'small-text'); return input(k, s[k]); };
    const groups = [['General', ['title', 'subtitle', 'description', 'image--id']], ['Design', ['n_columns', 'padding', 'background_color', 'background_image--id']]];
    form(`<div class="wing setting-page">${title(c.name)}${groups.map(([name, keys]) => `<h2>${name}</h2>${table(keys.filter(k => fields.includes(k)).map(k => [map[k], field(k)]))}`).join('')}</div>`, f => { for (const k of fields) {
        if (k.endsWith('--url'))
            s[k] = mediaSrc(f.get(k.replace('--url', '--id')));
        else if (k.endsWith('--alt'))
            s[k] = '';
        else if (f.has(k))
            s[k] = f.get(k);
    } state.sections[type] = s; if (saveState())
        notice('Settings saved.'); });
}
function collection(t) { if (t === 'post')
    return state.posts; if (t === 'page')
    return state.pages; return state.items[t] || (state.items[t] = []); }
function contentConfig(t) { return cfg(t) || { name: t === 'page' ? 'Pages' : 'Posts', labels: { singular_name: t === 'page' ? 'Page' : 'Post', image_name: 'Featured image' }, has_editor: true, has_thumbnail: true, post_columns: { title: 'Title', content: 'Content' } }; }
function listScreen() {
    const c = contentConfig(type), list = collection(type);
    const filter = q.get('status') || 'all', search = q.get('search') || '';
    const visible = list.filter(p => (filter === 'all' ? p.status !== 'trash' : p.status === filter) && p.title.toLowerCase().includes(search.toLowerCase()));
    const columns = Object.entries(c.post_columns || { title: 'Title' });
    const headers = columns.flatMap(([key, label]) => key === 'meta' ? Object.entries(label).map(([k, l]) => [k, l, 'meta']) : [[key, label, key]]);
    const all = list.filter(x => x.status !== 'trash').length;
    screen(title(c.name, `<a class="page-title-action" href="${url('edit', type)}">New ${esc(c.labels.singular_name)}</a>`) + `<div class="filter-links">${[['all', 'All', all], ['publish', 'Published', list.filter(x => x.status === 'publish').length], ['draft', 'Drafts', list.filter(x => x.status === 'draft').length], ['trash', 'Trash', list.filter(x => x.status === 'trash').length]].map(([v, l, n]) => `<a class="${filter === v ? 'current' : ''}" href="${url('list', type)}&status=${v}">${l} (${n})</a>`).join(' | ')}</div><div class="table-tools"><select id="bulk"><option value="">Bulk actions</option><option value="trash">Move to Trash</option><option value="publish">Publish / Restore</option>${filter === 'trash' ? '<option value="delete">Delete permanently</option>' : ''}</select><button class="button" id="apply">Apply</button><span class="spacer"></span><form id="search"><input name="search" value="${esc(search)}" aria-label="Search"><button class="button">Search ${esc(c.labels.singular_name)}</button></form></div><div class="table-scroll"><table class="wp-list-table"><thead><tr><th><input type="checkbox" id="select-all" aria-label="Select all"></th>${headers.map(([, l]) => `<th>${esc(l)}</th>`).join('')}<th>Date</th></tr></thead><tbody>${visible.map(p => `<tr><td><input type="checkbox" class="select-row" value="${p.id}" aria-label="Select ${esc(p.title)}"></td>${headers.map(([k, l, kind]) => `<td>${k === 'title' ? `<strong>${link(p.title || '(no title)', 'edit', type, p.id)}</strong> ${p.status === 'draft' ? '— Draft' : ''}<div class="row-actions">${p.status === 'trash' ? `<a href="#" data-action="publish" data-id="${p.id}">Restore</a> | <a class="danger" href="#" data-action="delete" data-id="${p.id}">Delete Permanently</a>` : `${link('Edit', 'edit', type, p.id)} | <a class="danger" href="#" data-action="trash" data-id="${p.id}">Trash</a>${type === 'post' || type === 'page' ? ` | <a href="${type === 'post' ? 'post' : 'page'}.html?id=${p.id}">View</a>` : ''}`}</div>` : kind === 'thumbnail' ? img(p.image, 'attachment-thumbnail', p.title) : kind === 'meta' ? esc(p.meta?.[k]) : esc(p.content)}</td>`).join('')}<td>${p.status === 'publish' ? 'Published' : p.status === 'trash' ? 'Trash' : 'Last Modified'}<br>2022/05/05</td></tr>`).join('') || `<tr><td colspan="${headers.length + 2}">No ${esc(c.labels.singular_name)} found</td></tr>`}</tbody></table></div>`);
    function action(ids, a) { if (!a)
        return; if (a === 'delete' && !confirm('Delete selected content permanently?'))
        return; for (const p of [...list])
        if (ids.includes(p.id)) {
            if (a === 'delete')
                list.splice(list.indexOf(p), 1);
            else
                p.status = a;
        } if (saveState())
        listScreen(); }
    document.querySelector('#select-all').onchange = e => document.querySelectorAll('.select-row').forEach(x => x.checked = e.target.checked);
    document.querySelector('#apply').onclick = () => action([...document.querySelectorAll('.select-row:checked')].map(x => +x.value), document.querySelector('#bulk').value);
    document.querySelector('#search').onsubmit = e => { e.preventDefault(); location.href = url('list', type) + '&status=' + filter + '&search=' + encodeURIComponent(new FormData(e.target).get('search')); };
    document.querySelectorAll('[data-action]').forEach(x => x.onclick = e => { e.preventDefault(); action([+x.dataset.id], x.dataset.action); });
}
function editScreen() {
    const c = contentConfig(type), list = collection(type);
    const old = list.find(x => x.id === id);
    const p = old || { id: nextId(), title: '', content: '', image: 0, meta: {}, status: 'draft' };
    const fields = Object.entries(c.meta_box?.fields || {});
    const meta = fields.length ? panel(c.meta_box.title, table(fields.map(([k, l]) => [l, k === 'fontawesome_icon_class' ? iconPicker('meta_' + k, p.meta?.[k]) : input('meta_' + k, p.meta?.[k])]))) : '';
    const editor = c.has_editor ? `<div class="panel"><div class="editor-tools"><button type="button" id="insert-media">Add Media</button><button type="button" data-format="bold">B</button><button type="button" data-format="italic"><i>I</i></button><button type="button" data-format="link">Link</button></div><textarea name="content" class="editor-text" rows="12">${esc(p.content)}</textarea></div>` : '';
    form(`${title((old ? 'Edit ' : 'Add New ') + c.labels.singular_name)}<div class="editor-layout"><div>${input('title', p.title, 'text', 'editor-title', 'placeholder="Enter title here" required')}${editor}${meta}</div><aside>${panel('Publish', `<p>Status: ${esc(p.status === 'publish' ? 'Published' : 'Draft')}</p><p><button type="submit" name="save" value="draft" class="button">Save Draft</button></p><p>${old ? `<a class="danger" href="#" id="trash">Move to Trash</a> ` : ''}<button type="submit" name="save" value="publish" class="button-primary">${old?.status === 'publish' ? 'Update' : 'Publish'}</button></p>`)}${c.has_thumbnail ? panel(c.labels.image_name, imagePicker('image', p.image, 'Set ' + c.labels.image_name.toLowerCase(), 'Remove ' + c.labels.image_name.toLowerCase())) : ''}</aside></div>`, (f, el) => { p.title = f.get('title'); if (c.has_editor)
        p.content = f.get('content'); if (c.has_thumbnail)
        p.image = +f.get('image') || 0; p.meta ||= {}; for (const [key] of fields)
        p.meta[key] = f.get('meta_' + key); p.status = el.dataset.mode || 'publish'; if (!old)
        list.push(p); if (saveState())
        location.href = url('edit', type, p.id) + '&saved=1'; }, '');
    document.querySelectorAll('[name=save]').forEach(b => b.onclick = () => document.getElementById('edit-form').dataset.mode = b.value);
    if (q.has('saved'))
        notice('Content saved.');
    document.querySelector('#trash')?.addEventListener('click', e => { e.preventDefault(); p.status = 'trash'; saveState(); location.href = url('list', type); });
    document.querySelector('#insert-media')?.addEventListener('click', () => mediaModal(m => { const el = document.querySelector('[name=content]'); el.value += '\n<img src="' + esc(m.src) + '" alt="' + esc(m.title) + '">'; }));
    document.querySelectorAll('[data-format]').forEach(b => b.onclick = () => { const el = document.querySelector('[name=content]'); const t = el.value.slice(el.selectionStart, el.selectionEnd); const tag = b.dataset.format === 'bold' ? 'strong' : b.dataset.format === 'italic' ? 'em' : null; let value = tag ? '<' + tag + '>' + t + '</' + tag + '>' : t; if (!tag) {
        const href = prompt('Link URL', 'https://');
        if (!href)
            return;
        value = '<a href="' + esc(safeUrl(href)) + '">' + (t || esc(href)) + '</a>';
    } el.setRangeText(value, el.selectionStart, el.selectionEnd, 'end'); el.focus(); });
}
function modal(heading, body, buttons) { const m = document.createElement('div'); m.className = 'modal-overlay'; m.innerHTML = `<div class="modal-panel" role="dialog" aria-modal="true" aria-label="${esc(heading)}"><header><h2>${esc(heading)}</h2><button type="button" class="close-modal" aria-label="Close">×</button></header><div class="modal-body">${body}</div><footer>${buttons}</footer></div>`; document.body.append(m); m.querySelector('.close-modal').onclick = () => m.remove(); m.onclick = e => { if (e.target === m)
    m.remove(); }; return m; }
const imageOutputCache = new Map();
const MAX_CACHED_IMAGES = 6;
const MAX_CACHED_IMAGE_LENGTH = 2_000_000;

async function encodeMediaImage(file) {
    const bitmap = await createImageBitmap(file);
    try {
        const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext('2d');
        if (!context)
            throw Error('Image processing is unavailable.');
        context.imageSmoothingQuality = 'high';
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/png');
    } finally {
        bitmap.close();
    }
}

async function prepareMediaImage(file) {
    // Use content identity rather than filenames to reuse identical image processing results.
    const digest = globalThis.crypto?.subtle;
    if (!digest || file.size > 16 * 1024 * 1024)
        return encodeMediaImage(file);
    const hash = await digest.digest('SHA-256', await file.arrayBuffer());
    const key = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
    if (imageOutputCache.has(key)) {
        const result = imageOutputCache.get(key);
        imageOutputCache.delete(key);
        imageOutputCache.set(key, result);
        return result;
    }
    const pending = encodeMediaImage(file);
    imageOutputCache.set(key, pending);
    while (imageOutputCache.size > MAX_CACHED_IMAGES)
        imageOutputCache.delete(imageOutputCache.keys().next().value);
    try {
        const output = await pending;
        if (output.length > MAX_CACHED_IMAGE_LENGTH && imageOutputCache.get(key) === pending)
            imageOutputCache.delete(key);
        return output;
    } catch (error) {
        if (imageOutputCache.get(key) === pending)
            imageOutputCache.delete(key);
        throw error;
    }
}

async function upload(file) {
    if (!file || !file.type.startsWith('image/'))
        throw Error('Choose an image file.');
    const src = await prepareMediaImage(file);
    const media = { id: nextId(), title: file.name, src };
    state.media.push(media);
    if (!saveState()) {
        state.media.pop();
        throw Error('Could not save image.');
    }
    return media;
}

function mediaTiles(list) { return `<div class="media-grid">${list.map(m => `<button type="button" class="media-tile" data-media="${m.id}"><img src="${esc(m.src)}" alt="${esc(m.title)}"><span>${esc(m.title)}</span></button>`).join('')}</div>`; }
function mediaModal(onPick) { let selected = null; const m = modal('Select or Upload Media', '<div class="table-tools"><label class="button">Upload files <input type="file" id="media-file" accept="image/*" hidden></label><span class="spacer"></span><input id="media-search" placeholder="Search media"></div><div id="media-grid"></div>', '<button type="button" class="button-primary" id="select-media" disabled>Insert image</button>'); const render = () => { const text = m.querySelector('#media-search').value.toLowerCase(); m.querySelector('#media-grid').innerHTML = mediaTiles(state.media.filter(x => x.title.toLowerCase().includes(text))); m.querySelectorAll('[data-media]').forEach(b => { if (+b.dataset.media === selected)
    b.classList.add('selected'); b.onclick = () => { selected = +b.dataset.media; m.querySelector('#select-media').disabled = false; render(); }; }); }; render(); m.querySelector('#media-search').oninput = render; m.querySelector('#media-file').onchange = async (e) => { try {
    const x = await upload(e.target.files[0]);
    selected = x.id;
    m.querySelector('#select-media').disabled = false;
    render();
}
catch (err) {
    alert(err.message);
} }; m.querySelector('#select-media').onclick = () => { const x = state.media.find(m => m.id === selected); if (x)
    onPick(x); m.remove(); }; }
function wireMedia(root = document) { root.querySelectorAll('[data-picker]').forEach(box => { const field = box.querySelector('input'), image = box.querySelector('img'), remove = box.querySelector('.remove-media'); box.querySelector('.choose-media').onclick = () => mediaModal(m => { field.value = m.id; image.src = m.src; image.hidden = false; remove.hidden = false; field.dispatchEvent(new Event('change', { bubbles: true })); }); remove.onclick = e => { e.preventDefault(); field.value = ''; image.removeAttribute('src'); image.hidden = true; remove.hidden = true; field.dispatchEvent(new Event('change', { bubbles: true })); }; }); }
// Icon names from Simple FontAwesome Icon Picker (MIT, Aumkar Thakur).
const ICONS = [
    "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "a", "address-book",
    "contact-book", "address-card", "contact-card", "vcard", "align-center", "align-justify", "align-left", "align-right", "anchor", "anchor-circle-check", "anchor-circle-exclamation", "anchor-circle-xmark",
    "anchor-lock", "angle-down", "angle-left", "angle-right", "angle-up", "angles-down", "angle-double-down", "angles-left", "angle-double-left", "angles-right", "angle-double-right", "angles-up",
    "angle-double-up", "ankh", "apple-whole", "apple-alt", "archway", "arrow-down", "arrow-down-1-9", "sort-numeric-asc", "sort-numeric-down", "arrow-down-9-1", "sort-numeric-desc", "sort-numeric-down-alt",
    "arrow-down-a-z", "sort-alpha-asc", "sort-alpha-down", "arrow-down-long", "long-arrow-down", "arrow-down-short-wide", "sort-amount-desc", "sort-amount-down-alt", "arrow-down-up-across-line", "arrow-down-up-lock", "arrow-down-wide-short", "sort-amount-asc",
    "sort-amount-down", "arrow-down-z-a", "sort-alpha-desc", "sort-alpha-down-alt", "arrow-left", "arrow-left-long", "long-arrow-left", "arrow-pointer", "mouse-pointer", "arrow-right", "arrow-right-arrow-left", "exchange",
    "arrow-right-from-bracket", "sign-out", "arrow-right-long", "long-arrow-right", "arrow-right-to-bracket", "sign-in", "arrow-right-to-city", "arrow-rotate-left", "arrow-left-rotate", "arrow-rotate-back", "arrow-rotate-backward", "undo",
    "arrow-rotate-right", "arrow-right-rotate", "arrow-rotate-forward", "redo", "arrow-trend-down", "arrow-trend-up", "arrow-turn-down", "level-down", "arrow-turn-up", "level-up", "arrow-up", "arrow-up-1-9",
    "sort-numeric-up", "arrow-up-9-1", "sort-numeric-up-alt", "arrow-up-a-z", "sort-alpha-up", "arrow-up-from-bracket", "arrow-up-from-ground-water", "arrow-up-from-water-pump", "arrow-up-long", "long-arrow-up", "arrow-up-right-dots", "arrow-up-right-from-square",
    "external-link", "arrow-up-short-wide", "sort-amount-up-alt", "arrow-up-wide-short", "sort-amount-up", "arrow-up-z-a", "sort-alpha-up-alt", "arrows-down-to-line", "arrows-down-to-people", "arrows-left-right", "arrows-h", "arrows-left-right-to-line",
    "arrows-rotate", "refresh", "sync", "arrows-spin", "arrows-split-up-and-left", "arrows-to-circle", "arrows-to-dot", "arrows-to-eye", "arrows-turn-right", "arrows-turn-to-dots", "arrows-up-down", "arrows-v",
    "arrows-up-down-left-right", "arrows", "arrows-up-to-line", "asterisk", "at", "atom", "audio-description", "austral-sign", "award", "b", "baby", "baby-carriage",
    "carriage-baby", "backward", "backward-fast", "fast-backward", "backward-step", "step-backward", "bacon", "bacteria", "bacterium", "bag-shopping", "shopping-bag", "bahai",
    "baht-sign", "ban", "cancel", "ban-smoking", "smoking-ban", "bandage", "band-aid", "barcode", "bars", "navicon", "bars-progress", "tasks-alt",
    "bars-staggered", "reorder", "stream", "baseball", "baseball-ball", "baseball-bat-ball", "basket-shopping", "shopping-basket", "basketball", "basketball-ball", "bath", "bathtub",
    "battery-empty", "battery-0", "battery-full", "battery", "battery-5", "battery-half", "battery-3", "battery-quarter", "battery-2", "battery-three-quarters", "battery-4", "bed",
    "bed-pulse", "procedures", "beer-mug-empty", "beer", "bell", "bell-concierge", "concierge-bell", "bell-slash", "bezier-curve", "bicycle", "binoculars", "biohazard",
    "bitcoin-sign", "blender", "blender-phone", "blog", "bold", "bolt", "zap", "bolt-lightning", "bomb", "bone", "bong", "book",
    "book-atlas", "atlas", "book-bible", "bible", "book-bookmark", "book-journal-whills", "journal-whills", "book-medical", "book-open", "book-open-reader", "book-reader", "book-quran",
    "quran", "book-skull", "book-dead", "bookmark", "border-all", "border-none", "border-top-left", "border-style", "bore-hole", "bottle-droplet", "bottle-water", "bowl-food",
    "bowl-rice", "bowling-ball", "box", "box-archive", "archive", "box-open", "box-tissue", "boxes-packing", "boxes-stacked", "boxes", "boxes-alt", "braille",
    "brain", "brazilian-real-sign", "bread-slice", "bridge", "bridge-circle-check", "bridge-circle-exclamation", "bridge-circle-xmark", "bridge-lock", "bridge-water", "briefcase", "briefcase-medical", "broom",
    "broom-ball", "quidditch", "quidditch-broom-ball", "brush", "bucket", "bug", "bug-slash", "bugs", "building", "building-circle-arrow-right", "building-circle-check", "building-circle-exclamation",
    "building-circle-xmark", "building-columns", "bank", "institution", "museum", "university", "building-flag", "building-lock", "building-ngo", "building-shield", "building-un", "building-user",
    "building-wheat", "bullhorn", "bullseye", "burger", "hamburger", "burst", "bus", "bus-simple", "bus-alt", "business-time", "briefcase-clock", "c",
    "cake-candles", "birthday-cake", "cake", "calculator", "calendar", "calendar-check", "calendar-day", "calendar-days", "calendar-alt", "calendar-minus", "calendar-plus", "calendar-week",
    "calendar-xmark", "calendar-times", "camera", "camera-alt", "camera-retro", "camera-rotate", "campground", "candy-cane", "cannabis", "capsules", "car", "automobile",
    "car-battery", "battery-car", "car-burst", "car-crash", "car-on", "car-rear", "car-alt", "car-side", "car-tunnel", "caravan", "caret-down", "caret-left",
    "caret-right", "caret-up", "carrot", "cart-arrow-down", "cart-flatbed", "dolly-flatbed", "cart-flatbed-suitcase", "luggage-cart", "cart-plus", "cart-shopping", "shopping-cart", "cash-register",
    "cat", "cedi-sign", "cent-sign", "certificate", "chair", "chalkboard", "blackboard", "chalkboard-user", "chalkboard-teacher", "champagne-glasses", "glass-cheers", "charging-station",
    "chart-area", "area-chart", "chart-bar", "bar-chart", "chart-column", "chart-gantt", "chart-line", "line-chart", "chart-pie", "pie-chart", "chart-simple", "check",
    "check-double", "check-to-slot", "vote-yea", "cheese", "chess", "chess-bishop", "chess-board", "chess-king", "chess-knight", "chess-pawn", "chess-queen", "chess-rook",
    "chevron-down", "chevron-left", "chevron-right", "chevron-up", "child", "child-dress", "child-reaching", "child-rifle", "children", "church", "circle", "circle-arrow-down",
    "arrow-circle-down", "circle-arrow-left", "arrow-circle-left", "circle-arrow-right", "arrow-circle-right", "circle-arrow-up", "arrow-circle-up", "circle-check", "check-circle", "circle-chevron-down", "chevron-circle-down", "circle-chevron-left",
    "chevron-circle-left", "circle-chevron-right", "chevron-circle-right", "circle-chevron-up", "chevron-circle-up", "circle-dollar-to-slot", "donate", "circle-dot", "dot-circle", "circle-down", "arrow-alt-circle-down", "circle-exclamation",
    "exclamation-circle", "circle-h", "hospital-symbol", "circle-half-stroke", "adjust", "circle-info", "info-circle", "circle-left", "arrow-alt-circle-left", "circle-minus", "minus-circle", "circle-nodes",
    "circle-notch", "circle-pause", "pause-circle", "circle-play", "play-circle", "circle-plus", "plus-circle", "circle-question", "question-circle", "circle-radiation", "radiation-alt", "circle-right",
    "arrow-alt-circle-right", "circle-stop", "stop-circle", "circle-up", "arrow-alt-circle-up", "circle-user", "user-circle", "circle-xmark", "times-circle", "xmark-circle", "city", "clapperboard",
    "clipboard", "clipboard-check", "clipboard-list", "clipboard-question", "clipboard-user", "clock", "clock-four", "clock-rotate-left", "history", "clone", "closed-captioning", "cloud",
    "cloud-arrow-down", "cloud-download", "cloud-download-alt", "cloud-arrow-up", "cloud-upload", "cloud-upload-alt", "cloud-bolt", "thunderstorm", "cloud-meatball", "cloud-moon", "cloud-moon-rain", "cloud-rain",
    "cloud-showers-heavy", "cloud-showers-water", "cloud-sun", "cloud-sun-rain", "clover", "code", "code-branch", "code-commit", "code-compare", "code-fork", "code-merge", "code-pull-request",
    "coins", "colon-sign", "comment", "comment-dollar", "comment-dots", "commenting", "comment-medical", "comment-slash", "comment-sms", "sms", "comments", "comments-dollar",
    "compact-disc", "compass", "compass-drafting", "drafting-compass", "compress", "computer", "computer-mouse", "mouse", "cookie", "cookie-bite", "copy", "copyright",
    "couch", "cow", "credit-card", "credit-card-alt", "crop", "crop-simple", "crop-alt", "cross", "crosshairs", "crow", "crown", "crutch",
    "cruzeiro-sign", "cube", "cubes", "cubes-stacked", "d", "database", "delete-left", "backspace", "democrat", "desktop", "desktop-alt", "dharmachakra",
    "diagram-next", "diagram-predecessor", "diagram-project", "project-diagram", "diagram-successor", "diamond", "diamond-turn-right", "directions", "dice", "dice-d20", "dice-d6", "dice-five",
    "dice-four", "dice-one", "dice-six", "dice-three", "dice-two", "disease", "display", "divide", "dna", "dog", "dollar-sign", "dollar",
    "usd", "dolly", "dolly-box", "dong-sign", "door-closed", "door-open", "dove", "down-left-and-up-right-to-center", "compress-alt", "down-long", "long-arrow-alt-down", "download",
    "dragon", "draw-polygon", "droplet", "tint", "droplet-slash", "tint-slash", "drum", "drum-steelpan", "drumstick-bite", "dumbbell", "dumpster", "dumpster-fire",
    "dungeon", "e", "ear-deaf", "deaf", "deafness", "hard-of-hearing", "ear-listen", "assistive-listening-systems", "earth-africa", "globe-africa", "earth-americas", "earth",
    "earth-america", "globe-americas", "earth-asia", "globe-asia", "earth-europe", "globe-europe", "earth-oceania", "globe-oceania", "egg", "eject", "elevator", "ellipsis",
    "ellipsis-h", "ellipsis-vertical", "ellipsis-v", "envelope", "envelope-circle-check", "envelope-open", "envelope-open-text", "envelopes-bulk", "mail-bulk", "equals", "eraser", "ethernet",
    "euro-sign", "eur", "euro", "exclamation", "expand", "explosion", "eye", "eye-dropper", "eye-dropper-empty", "eyedropper", "eye-low-vision", "low-vision",
    "eye-slash", "f", "face-angry", "angry", "face-dizzy", "dizzy", "face-flushed", "flushed", "face-frown", "frown", "face-frown-open", "frown-open",
    "face-grimace", "grimace", "face-grin", "grin", "face-grin-beam", "grin-beam", "face-grin-beam-sweat", "grin-beam-sweat", "face-grin-hearts", "grin-hearts", "face-grin-squint", "grin-squint",
    "face-grin-squint-tears", "grin-squint-tears", "face-grin-stars", "grin-stars", "face-grin-tears", "grin-tears", "face-grin-tongue", "grin-tongue", "face-grin-tongue-squint", "grin-tongue-squint", "face-grin-tongue-wink", "grin-tongue-wink",
    "face-grin-wide", "grin-alt", "face-grin-wink", "grin-wink", "face-kiss", "kiss", "face-kiss-beam", "kiss-beam", "face-kiss-wink-heart", "kiss-wink-heart", "face-laugh", "laugh",
    "face-laugh-beam", "laugh-beam", "face-laugh-squint", "laugh-squint", "face-laugh-wink", "laugh-wink", "face-meh", "meh", "face-meh-blank", "meh-blank", "face-rolling-eyes", "meh-rolling-eyes",
    "face-sad-cry", "sad-cry", "face-sad-tear", "sad-tear", "face-smile", "smile", "face-smile-beam", "smile-beam", "face-smile-wink", "smile-wink", "face-surprise", "surprise",
    "face-tired", "tired", "fan", "faucet", "faucet-drip", "fax", "feather", "feather-pointed", "feather-alt", "ferry", "file", "file-arrow-down",
    "file-download", "file-arrow-up", "file-upload", "file-audio", "file-circle-check", "file-circle-exclamation", "file-circle-minus", "file-circle-plus", "file-circle-question", "file-circle-xmark", "file-code", "file-contract",
    "file-csv", "file-excel", "file-export", "arrow-right-from-file", "file-image", "file-import", "arrow-right-to-file", "file-invoice", "file-invoice-dollar", "file-lines", "file-alt", "file-text",
    "file-medical", "file-pdf", "file-pen", "file-edit", "file-powerpoint", "file-prescription", "file-shield", "file-signature", "file-video", "file-waveform", "file-medical-alt", "file-word",
    "file-zipper", "file-archive", "fill", "fill-drip", "film", "filter", "filter-circle-dollar", "funnel-dollar", "filter-circle-xmark", "fingerprint", "fire", "fire-burner",
    "fire-extinguisher", "fire-flame-curved", "fire-alt", "fire-flame-simple", "burn", "fish", "fish-fins", "flag", "flag-checkered", "flag-usa", "flask", "flask-vial",
    "floppy-disk", "save", "florin-sign", "folder", "folder-blank", "folder-closed", "folder-minus", "folder-open", "folder-plus", "folder-tree", "font", "football",
    "football-ball", "forward", "forward-fast", "fast-forward", "forward-step", "step-forward", "franc-sign", "frog", "futbol", "futbol-ball", "soccer-ball", "g",
    "gamepad", "gas-pump", "gauge", "dashboard", "gauge-med", "tachometer-alt-average", "gauge-high", "tachometer-alt", "tachometer-alt-fast", "gauge-simple", "gauge-simple-med", "tachometer-average",
    "gauge-simple-high", "tachometer", "tachometer-fast", "gavel", "legal", "gear", "cog", "gears", "cogs", "gem", "genderless", "ghost",
    "gift", "gifts", "glass-water", "glass-water-droplet", "glasses", "globe", "golf-ball-tee", "golf-ball", "gopuram", "graduation-cap", "mortar-board", "greater-than",
    "greater-than-equal", "grip", "grip-horizontal", "grip-lines", "grip-lines-vertical", "grip-vertical", "group-arrows-rotate", "guarani-sign", "guitar", "gun", "h", "hammer",
    "hamsa", "hand", "hand-paper", "hand-back-fist", "hand-rock", "hand-dots", "allergies", "hand-fist", "fist-raised", "hand-holding", "hand-holding-dollar", "hand-holding-usd",
    "hand-holding-droplet", "hand-holding-water", "hand-holding-hand", "hand-holding-heart", "hand-holding-medical", "hand-lizard", "hand-middle-finger", "hand-peace", "hand-point-down", "hand-point-left", "hand-point-right", "hand-point-up",
    "hand-pointer", "hand-scissors", "hand-sparkles", "hand-spock", "handcuffs", "hands", "sign-language", "signing", "hands-asl-interpreting", "american-sign-language-interpreting", "asl-interpreting", "hands-american-sign-language-interpreting",
    "hands-bound", "hands-bubbles", "hands-wash", "hands-clapping", "hands-holding", "hands-holding-child", "hands-holding-circle", "hands-praying", "praying-hands", "handshake", "handshake-angle", "hands-helping",
    "handshake-simple", "handshake-alt", "handshake-simple-slash", "handshake-alt-slash", "handshake-slash", "hanukiah", "hard-drive", "hdd", "hashtag", "hat-cowboy", "hat-cowboy-side", "hat-wizard",
    "head-side-cough", "head-side-cough-slash", "head-side-mask", "head-side-virus", "heading", "header", "headphones", "headphones-simple", "headphones-alt", "headset", "heart", "heart-circle-bolt",
    "heart-circle-check", "heart-circle-exclamation", "heart-circle-minus", "heart-circle-plus", "heart-circle-xmark", "heart-crack", "heart-broken", "heart-pulse", "heartbeat", "helicopter", "helicopter-symbol", "helmet-safety",
    "hard-hat", "hat-hard", "helmet-un", "highlighter", "hill-avalanche", "hill-rockslide", "hippo", "hockey-puck", "holly-berry", "horse", "horse-head", "hospital",
    "hospital-alt", "hospital-wide", "hospital-user", "hot-tub-person", "hot-tub", "hotdog", "hotel", "hourglass", "hourglass-2", "hourglass-half", "hourglass-empty", "hourglass-end",
    "hourglass-3", "hourglass-start", "hourglass-1", "house", "home", "home-alt", "home-lg-alt", "house-chimney", "home-lg", "house-chimney-crack", "house-damage", "house-chimney-medical",
    "clinic-medical", "house-chimney-user", "house-chimney-window", "house-circle-check", "house-circle-exclamation", "house-circle-xmark", "house-crack", "house-fire", "house-flag", "house-flood-water", "house-flood-water-circle-arrow-right", "house-laptop",
    "laptop-house", "house-lock", "house-medical", "house-medical-circle-check", "house-medical-circle-exclamation", "house-medical-circle-xmark", "house-medical-flag", "house-signal", "house-tsunami", "house-user", "home-user", "hryvnia-sign",
    "hryvnia", "hurricane", "i", "i-cursor", "ice-cream", "icicles", "icons", "heart-music-camera-bolt", "id-badge", "id-card", "drivers-license", "id-card-clip",
    "id-card-alt", "igloo", "image", "image-portrait", "portrait", "images", "inbox", "indent", "indian-rupee-sign", "indian-rupee", "inr", "industry",
    "infinity", "info", "italic", "j", "jar", "jar-wheat", "jedi", "jet-fighter", "fighter-jet", "jet-fighter-up", "joint", "jug-detergent",
    "k", "kaaba", "key", "keyboard", "khanda", "kip-sign", "kit-medical", "first-aid", "kitchen-set", "kiwi-bird", "l", "land-mine-on",
    "landmark", "landmark-dome", "landmark-alt", "landmark-flag", "language", "laptop", "laptop-code", "laptop-file", "laptop-medical", "lari-sign", "layer-group", "leaf",
    "left-long", "long-arrow-alt-left", "left-right", "arrows-alt-h", "lemon", "less-than", "less-than-equal", "life-ring", "lightbulb", "lines-leaning", "link", "chain",
    "link-slash", "chain-broken", "chain-slash", "unlink", "lira-sign", "list", "list-squares", "list-check", "tasks", "list-ol", "list-1-2", "list-numeric",
    "list-ul", "list-dots", "litecoin-sign", "location-arrow", "location-crosshairs", "location", "location-dot", "map-marker-alt", "location-pin", "map-marker", "location-pin-lock", "lock",
    "lock-open", "locust", "lungs", "lungs-virus", "m", "magnet", "magnifying-glass", "search", "magnifying-glass-arrow-right", "magnifying-glass-chart", "magnifying-glass-dollar", "search-dollar",
    "magnifying-glass-location", "search-location", "magnifying-glass-minus", "search-minus", "magnifying-glass-plus", "search-plus", "manat-sign", "map", "map-location", "map-marked", "map-location-dot", "map-marked-alt",
    "map-pin", "marker", "mars", "mars-and-venus", "mars-and-venus-burst", "mars-double", "mars-stroke", "mars-stroke-right", "mars-stroke-h", "mars-stroke-up", "mars-stroke-v", "martini-glass",
    "glass-martini-alt", "martini-glass-citrus", "cocktail", "martini-glass-empty", "glass-martini", "mask", "mask-face", "mask-ventilator", "masks-theater", "theater-masks", "mattress-pillow", "maximize",
    "expand-arrows-alt", "medal", "memory", "menorah", "mercury", "message", "comment-alt", "meteor", "microchip", "microphone", "microphone-lines", "microphone-alt",
    "microphone-lines-slash", "microphone-alt-slash", "microphone-slash", "microscope", "mill-sign", "minimize", "compress-arrows-alt", "minus", "subtract", "mitten", "mobile", "mobile-android",
    "mobile-phone", "mobile-button", "mobile-retro", "mobile-screen", "mobile-android-alt", "mobile-screen-button", "mobile-alt", "money-bill", "money-bill-1", "money-bill-alt", "money-bill-1-wave", "money-bill-wave-alt",
    "money-bill-transfer", "money-bill-trend-up", "money-bill-wave", "money-bill-wheat", "money-bills", "money-check", "money-check-dollar", "money-check-alt", "monument", "moon", "mortar-pestle", "mosque",
    "mosquito", "mosquito-net", "motorcycle", "mound", "mountain", "mountain-city", "mountain-sun", "mug-hot", "mug-saucer", "coffee", "music", "n",
    "naira-sign", "network-wired", "neuter", "newspaper", "not-equal", "note-sticky", "sticky-note", "notes-medical", "o", "object-group", "object-ungroup", "oil-can",
    "oil-well", "om", "otter", "outdent", "dedent", "p", "pager", "paint-roller", "paintbrush", "paint-brush", "palette", "pallet",
    "panorama", "paper-plane", "paperclip", "parachute-box", "paragraph", "passport", "paste", "file-clipboard", "pause", "paw", "peace", "pen",
    "pen-clip", "pen-alt", "pen-fancy", "pen-nib", "pen-ruler", "pencil-ruler", "pen-to-square", "edit", "pencil", "pencil-alt", "people-arrows-left-right", "people-arrows",
    "people-carry-box", "people-carry", "people-group", "people-line", "people-pulling", "people-robbery", "people-roof", "pepper-hot", "percent", "percentage", "person", "male",
    "person-arrow-down-to-line", "person-arrow-up-from-line", "person-biking", "biking", "person-booth", "person-breastfeeding", "person-burst", "person-cane", "person-chalkboard", "person-circle-check", "person-circle-exclamation", "person-circle-minus",
    "person-circle-plus", "person-circle-question", "person-circle-xmark", "person-digging", "digging", "person-dots-from-line", "diagnoses", "person-dress", "female", "person-dress-burst", "person-drowning", "person-falling",
    "person-falling-burst", "person-half-dress", "person-harassing", "person-hiking", "hiking", "person-military-pointing", "person-military-rifle", "person-military-to-person", "person-praying", "pray", "person-pregnant", "person-rays",
    "person-rifle", "person-running", "running", "person-shelter", "person-skating", "skating", "person-skiing", "skiing", "person-skiing-nordic", "skiing-nordic", "person-snowboarding", "snowboarding",
    "person-swimming", "swimmer", "person-through-window", "person-walking", "walking", "person-walking-arrow-loop-left", "person-walking-arrow-right", "person-walking-dashed-line-arrow-right", "person-walking-luggage", "person-walking-with-cane", "blind", "peseta-sign",
    "peso-sign", "phone", "phone-flip", "phone-alt", "phone-slash", "phone-volume", "volume-control-phone", "photo-film", "photo-video", "piggy-bank", "pills", "pizza-slice",
    "place-of-worship", "plane", "plane-arrival", "plane-circle-check", "plane-circle-exclamation", "plane-circle-xmark", "plane-departure", "plane-lock", "plane-slash", "plane-up", "plant-wilt", "plate-wheat",
    "play", "plug", "plug-circle-bolt", "plug-circle-check", "plug-circle-exclamation", "plug-circle-minus", "plug-circle-plus", "plug-circle-xmark", "plus", "add", "plus-minus", "podcast",
    "poo", "poo-storm", "poo-bolt", "poop", "power-off", "prescription", "prescription-bottle", "prescription-bottle-medical", "prescription-bottle-alt", "print", "pump-medical", "pump-soap",
    "puzzle-piece", "q", "qrcode", "question", "quote-left", "quote-left-alt", "quote-right", "quote-right-alt", "r", "radiation", "radio", "rainbow",
    "ranking-star", "receipt", "record-vinyl", "rectangle-ad", "ad", "rectangle-list", "list-alt", "rectangle-xmark", "rectangle-times", "times-rectangle", "window-close", "recycle",
    "registered", "repeat", "reply", "mail-reply", "reply-all", "mail-reply-all", "republican", "restroom", "retweet", "ribbon", "right-from-bracket", "sign-out-alt",
    "right-left", "exchange-alt", "right-long", "long-arrow-alt-right", "right-to-bracket", "sign-in-alt", "ring", "road", "road-barrier", "road-bridge", "road-circle-check", "road-circle-exclamation",
    "road-circle-xmark", "road-lock", "road-spikes", "robot", "rocket", "rotate", "sync-alt", "rotate-left", "rotate-back", "rotate-backward", "undo-alt", "rotate-right",
    "redo-alt", "rotate-forward", "route", "rss", "feed", "ruble-sign", "rouble", "rub", "ruble", "rug", "ruler", "ruler-combined",
    "ruler-horizontal", "ruler-vertical", "rupee-sign", "rupee", "rupiah-sign", "s", "sack-dollar", "sack-xmark", "sailboat", "satellite", "satellite-dish", "scale-balanced",
    "balance-scale", "scale-unbalanced", "balance-scale-left", "scale-unbalanced-flip", "balance-scale-right", "school", "school-circle-check", "school-circle-exclamation", "school-circle-xmark", "school-flag", "school-lock", "scissors",
    "cut", "screwdriver", "screwdriver-wrench", "tools", "scroll", "scroll-torah", "torah", "sd-card", "section", "seedling", "sprout", "server",
    "shapes", "triangle-circle-square", "share", "arrow-turn-right", "mail-forward", "share-from-square", "share-square", "share-nodes", "share-alt", "sheet-plastic", "shekel-sign", "ils",
    "shekel", "sheqel", "sheqel-sign", "shield", "shield-blank", "shield-cat", "shield-dog", "shield-halved", "shield-alt", "shield-heart", "shield-virus", "ship",
    "shirt", "t-shirt", "tshirt", "shoe-prints", "shop", "store-alt", "shop-lock", "shop-slash", "store-alt-slash", "shower", "shrimp", "shuffle",
    "random", "shuttle-space", "space-shuttle", "sign-hanging", "sign", "signal", "signal-5", "signal-perfect", "signature", "signs-post", "map-signs", "sim-card",
    "sink", "sitemap", "skull", "skull-crossbones", "slash", "sleigh", "sliders", "sliders-h", "smog", "smoking", "snowflake", "snowman",
    "snowplow", "soap", "socks", "solar-panel", "sort", "unsorted", "sort-down", "sort-desc", "sort-up", "sort-asc", "spa", "spaghetti-monster-flying",
    "pastafarianism", "spell-check", "spider", "spinner", "splotch", "spoon", "utensil-spoon", "spray-can", "spray-can-sparkles", "air-freshener", "square", "square-arrow-up-right",
    "external-link-square", "square-caret-down", "caret-square-down", "square-caret-left", "caret-square-left", "square-caret-right", "caret-square-right", "square-caret-up", "caret-square-up", "square-check", "check-square", "square-envelope",
    "envelope-square", "square-full", "square-h", "h-square", "square-minus", "minus-square", "square-nfi", "square-parking", "parking", "square-pen", "pen-square", "pencil-square",
    "square-person-confined", "square-phone", "phone-square", "square-phone-flip", "phone-square-alt", "square-plus", "plus-square", "square-poll-horizontal", "poll-h", "square-poll-vertical", "poll", "square-root-variable",
    "square-root-alt", "square-rss", "rss-square", "square-share-nodes", "share-alt-square", "square-up-right", "external-link-square-alt", "square-virus", "square-xmark", "times-square", "xmark-square", "staff-aesculapius",
    "rod-asclepius", "rod-snake", "staff-snake", "stairs", "stamp", "star", "star-and-crescent", "star-half", "star-half-stroke", "star-half-alt", "star-of-david", "star-of-life",
    "sterling-sign", "gbp", "pound-sign", "stethoscope", "stop", "stopwatch", "stopwatch-20", "store", "store-slash", "street-view", "strikethrough", "stroopwafel",
    "subscript", "suitcase", "suitcase-medical", "medkit", "suitcase-rolling", "sun", "sun-plant-wilt", "superscript", "swatchbook", "synagogue", "syringe", "t",
    "table", "table-cells", "th", "table-cells-large", "th-large", "table-columns", "columns", "table-list", "th-list", "table-tennis-paddle-ball", "ping-pong-paddle-ball", "table-tennis",
    "tablet", "tablet-android", "tablet-button", "tablet-screen-button", "tablet-alt", "tablets", "tachograph-digital", "digital-tachograph", "tag", "tags", "tape", "tarp",
    "tarp-droplet", "taxi", "cab", "teeth", "teeth-open", "temperature-arrow-down", "temperature-down", "temperature-arrow-up", "temperature-up", "temperature-empty", "temperature-0", "thermometer-0",
    "thermometer-empty", "temperature-full", "temperature-4", "thermometer-4", "thermometer-full", "temperature-half", "temperature-2", "thermometer-2", "thermometer-half", "temperature-high", "temperature-low", "temperature-quarter",
    "temperature-1", "thermometer-1", "thermometer-quarter", "temperature-three-quarters", "temperature-3", "thermometer-3", "thermometer-three-quarters", "tenge-sign", "tenge", "tent", "tent-arrow-down-to-line", "tent-arrow-left-right",
    "tent-arrow-turn-left", "tent-arrows-down", "tents", "terminal", "text-height", "text-slash", "remove-format", "text-width", "thermometer", "thumbs-down", "thumbs-up", "thumbtack",
    "thumb-tack", "ticket", "ticket-simple", "ticket-alt", "timeline", "toggle-off", "toggle-on", "toilet", "toilet-paper", "toilet-paper-slash", "toilet-portable", "toilets-portable",
    "toolbox", "tooth", "torii-gate", "tornado", "tower-broadcast", "broadcast-tower", "tower-cell", "tower-observation", "tractor", "trademark", "traffic-light", "trailer",
    "train", "train-subway", "subway", "train-tram", "tram", "transgender", "transgender-alt", "trash", "trash-arrow-up", "trash-restore", "trash-can", "trash-alt",
    "trash-can-arrow-up", "trash-restore-alt", "tree", "tree-city", "triangle-exclamation", "exclamation-triangle", "warning", "trophy", "trowel", "trowel-bricks", "truck", "truck-arrow-right",
    "truck-droplet", "truck-fast", "shipping-fast", "truck-field", "truck-field-un", "truck-front", "truck-medical", "ambulance", "truck-monster", "truck-moving", "truck-pickup", "truck-plane",
    "truck-ramp-box", "truck-loading", "tty", "teletype", "turkish-lira-sign", "try", "turkish-lira", "turn-down", "level-down-alt", "turn-up", "level-up-alt", "tv",
    "television", "tv-alt", "u", "umbrella", "umbrella-beach", "underline", "universal-access", "unlock", "unlock-keyhole", "unlock-alt", "up-down", "arrows-alt-v",
    "up-down-left-right", "arrows-alt", "up-long", "long-arrow-alt-up", "up-right-and-down-left-from-center", "expand-alt", "up-right-from-square", "external-link-alt", "upload", "user", "user-astronaut", "user-check",
    "user-clock", "user-doctor", "user-md", "user-gear", "user-cog", "user-graduate", "user-group", "user-friends", "user-injured", "user-large", "user-alt", "user-large-slash",
    "user-alt-slash", "user-lock", "user-minus", "user-ninja", "user-nurse", "user-pen", "user-edit", "user-plus", "user-secret", "user-shield", "user-slash", "user-tag",
    "user-tie", "user-xmark", "user-times", "users", "users-between-lines", "users-gear", "users-cog", "users-line", "users-rays", "users-rectangle", "users-slash", "users-viewfinder",
    "utensils", "cutlery", "v", "van-shuttle", "shuttle-van", "vault", "vector-square", "venus", "venus-double", "venus-mars", "vest", "vest-patches",
    "vial", "vial-circle-check", "vial-virus", "vials", "video", "video-camera", "video-slash", "vihara", "virus", "virus-covid", "virus-covid-slash", "virus-slash",
    "viruses", "voicemail", "volcano", "volleyball", "volleyball-ball", "volume-high", "volume-up", "volume-low", "volume-down", "volume-off", "volume-xmark", "volume-mute",
    "volume-times", "vr-cardboard", "w", "walkie-talkie", "wallet", "wand-magic", "magic", "wand-magic-sparkles", "magic-wand-sparkles", "wand-sparkles", "warehouse", "water",
    "water-ladder", "ladder-water", "swimming-pool", "wave-square", "weight-hanging", "weight-scale", "weight", "wheat-awn", "wheat-alt", "wheat-awn-circle-exclamation", "wheelchair", "wheelchair-move",
    "wheelchair-alt", "whiskey-glass", "glass-whiskey", "wifi", "wifi-3", "wifi-strong", "wind", "window-maximize", "window-minimize", "window-restore", "wine-bottle", "wine-glass",
    "wine-glass-empty", "wine-glass-alt", "won-sign", "krw", "won", "worm", "wrench", "x", "x-ray", "xmark", "close", "multiply",
    "remove", "times", "xmarks-lines", "y", "yen-sign", "cny", "jpy", "rmb", "yen", "yin-yang", "z"
];
function wireIcons() { document.querySelectorAll('[data-icons]').forEach(box => { const field = box.querySelector('input'), preview = box.querySelector('i'); box.querySelector('.howl-remove').onclick = e => { e.preventDefault(); field.value = ''; preview.className = ''; }; box.querySelector('.choose-icon').onclick = () => { let chosen = field.value; const m = modal('Icon Gallery', '<input id="icon-search" placeholder="Filter by name..."><div class="icon-chooser" id="icons" style="margin-top:15px"></div>', '<button type="button" class="button-primary" id="insert-icon">Insert icon</button>'); const render = () => { m.querySelector('#icons').innerHTML = ICONS.filter(x => x.includes(m.querySelector('#icon-search').value.toLowerCase())).map(x => `<button type="button" class="icon-choice ${chosen === 'fa-solid fa-' + x ? 'selected' : ''}" data-icon="fa-solid fa-${x}"><i class="fa-solid fa-${x}"></i><small>${esc(x)}</small></button>`).join(''); m.querySelectorAll('[data-icon]').forEach(b => b.onclick = () => { chosen = b.dataset.icon; render(); }); }; render(); m.querySelector('#icon-search').oninput = render; m.querySelector('#insert-icon').onclick = () => { field.value = chosen; preview.className = chosen; m.remove(); }; }; }); }
function mediaScreen() { screen(title('Media Library', `<label class="page-title-action">Add New <input type="file" accept="image/*" id="media-add" hidden></label>`) + `<div class="table-tools"><span>All media items</span><span class="spacer"></span><input id="library-search" placeholder="Search media"></div><div id="library-grid"></div>`); const render = () => { const text = document.querySelector('#library-search').value.toLowerCase(); document.querySelector('#library-grid').innerHTML = mediaTiles(state.media.filter(m => m.title.toLowerCase().includes(text))); document.querySelectorAll('[data-media]').forEach(b => b.onclick = () => { const m = state.media.find(x => x.id === +b.dataset.media); const dialog = modal('Attachment Details', `<img class="media-preview" src="${esc(m.src)}" alt=""><p>File name: ${esc(m.title)}</p><label>Title<br>${input('media-title', m.title)}</label><p><button type="button" class="button danger" id="delete-media">Delete permanently</button></p>`, '<button type="button" class="button-primary" id="save-media">Update</button>'); dialog.querySelector('#save-media').onclick = () => { m.title = dialog.querySelector('[name=media-title]').value; saveState(); dialog.remove(); render(); }; dialog.querySelector('#delete-media').onclick = () => { if (confirm('Delete this attachment permanently?')) {
    state.media = state.media.filter(x => x.id !== m.id);
    saveState();
    dialog.remove();
    render();
} }; }); }; render(); document.querySelector('#library-search').oninput = render; document.querySelector('#media-add').onchange = async (e) => { try {
    await upload(e.target.files[0]);
    render();
    notice('Media uploaded.');
}
catch (err) {
    notice(err.message, true);
} }; }
function menuScreen() {
    screen(title('Menus') + `<div class="editor-layout" style="grid-template-columns:280px minmax(0,1fr)"><div>${panel('Add menu items', `<form id="add-menu"><p><label>Navigation Label<br>${input('title', '', 'text', 'regular-text', 'required')}</label></p><p><label>URL<br>${input('url', '#', 'text', 'regular-text', 'required')}</label></p><p><button class="button">Add to Menu</button></p></form><h3>Pages</h3>${state.pages.filter(p => p.status === 'publish').map(p => `<p><button class="button add-page-menu" data-page="${p.id}">+ ${esc(p.title)}</button></p>`).join('')}<h3>Homepage sections</h3>${state.map.map(c => `<p><button class="button add-section-menu" data-type="${c.id}">+ ${esc(c.name)}</button></p>`).join('')}`)}</div><div>${panel('Menu structure', `<p>Menu Name: <b>Primary Menu</b></p><p>Change the order and navigation labels of the menu items.</p><div id="menu-rows" class="menu-editor"></div><p><button class="button-primary" id="save-menu">Save Menu</button></p>`)}</div></div>`);
    const capture = () => document.querySelectorAll('.menu-row').forEach(row => { const m = state.menu.find(x => x.id === +row.dataset.id); if (m) {
        m.title = row.querySelector('[name=label]').value;
        m.url = row.querySelector('[name=url]').value;
        m.depth = +row.querySelector('[name=depth]').value;
    } });
    const render = () => { document.querySelector('#menu-rows').innerHTML = state.menu.map((m, i) => `<div class="menu-row" data-id="${m.id}" style="margin-left:${(m.depth || 0) * 24}px"><input name="label" aria-label="Navigation label" value="${esc(m.title)}"><input name="url" aria-label="URL" value="${esc(m.url)}"><select name="depth" aria-label="Menu depth"><option value="0">Main</option><option value="1" ${m.depth === 1 ? 'selected' : ''}>Sub</option><option value="2" ${m.depth === 2 ? 'selected' : ''}>Nested</option></select><button type="button" class="button" data-move="-1" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="button" data-move="1" ${i === state.menu.length - 1 ? 'disabled' : ''}>↓</button><button type="button" class="button danger" data-remove>Remove</button></div>`).join(''); document.querySelectorAll('.menu-row').forEach(row => { const idx = () => state.menu.findIndex(x => x.id === +row.dataset.id); row.querySelectorAll('[data-move]').forEach(b => b.onclick = () => { capture(); const i = idx(), j = i + Number(b.dataset.move); if (j >= 0 && j < state.menu.length)
        [state.menu[i], state.menu[j]] = [state.menu[j], state.menu[i]]; render(); }); row.querySelector('[data-remove]').onclick = () => { capture(); state.menu.splice(idx(), 1); render(); }; row.querySelector('[name=depth]').onchange = () => { capture(); render(); }; }); };
    render();
    const add = (title, url) => { capture(); state.menu.push({ id: nextId(), key: '', title, url, depth: 0 }); render(); };
    document.querySelector('#add-menu').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); add(f.get('title'), f.get('url')); e.target.reset(); };
    document.querySelectorAll('.add-page-menu').forEach(b => b.onclick = () => { const p = state.pages.find(x => x.id === +b.dataset.page); add(p.title, p.key === 'page:home' ? 'index.html' : p.key === 'page:blog' ? 'blog.html' : 'page.html?id=' + p.id); });
    document.querySelectorAll('.add-section-menu').forEach(b => b.onclick = () => { const c = state.map.find(x => x.id === b.dataset.type); add(c.name, 'index.html#' + c.id.replaceAll('_', '-')); });
    document.querySelector('#save-menu').onclick = () => { capture(); if (saveState())
        notice('Menu saved.'); };
}
function commentsScreen() { screen(title('Comments') + `<div class="table-scroll"><table class="wp-list-table"><thead><tr><th>Author</th><th>Comment</th><th>In response to</th><th>Status</th></tr></thead><tbody>${state.comments.map(c => `<tr><td>${esc(c.author)}</td><td>${esc(c.content)}<div class="row-actions"><a href="#" data-comment="${c.id}" data-do="${c.status === 'approved' ? 'pending' : 'approved'}">${c.status === 'approved' ? 'Unapprove' : c.status === 'trash' ? 'Restore' : 'Approve'}</a> | <a href="#" data-comment="${c.id}" data-do="edit">Edit</a> | <a href="#" data-comment="${c.id}" data-do="reply">Reply</a> | <a href="#" class="danger" data-comment="${c.id}" data-do="delete">Trash</a></div></td><td><a href="post.html?id=${c.post}">${esc(state.posts.find(p => p.id === c.post)?.title || 'Post')}</a></td><td>${esc(c.status)}</td></tr>`).join('') || '<tr><td colspan="4">No comments found.</td></tr>'}</tbody></table></div>`); document.querySelectorAll('[data-comment]').forEach(a => a.onclick = e => { e.preventDefault(); const c = state.comments.find(x => x.id === +a.dataset.comment); const action = a.dataset.do; if (action === 'edit' || action === 'reply') {
    const m = modal(action === 'edit' ? 'Edit Comment' : 'Reply to Comment', `<label>Comment<textarea id="comment-edit" rows="8">${action === 'edit' ? esc(c.content) : ''}</textarea></label>`, '<button class="button-primary" id="comment-save">Save</button>');
    m.querySelector('#comment-save').onclick = () => { const val = m.querySelector('#comment-edit').value.trim(); if (!val)
        return; if (action === 'edit')
        c.content = val;
    else
        state.comments.push({ id: nextId(), post: c.post, author: 'admin', content: val, status: 'approved', parent: c.id }); saveState(); m.remove(); commentsScreen(); };
    return;
} if (action === 'delete') {
    if (!confirm('Move comment to Trash?'))
        return;
    c.status = 'trash';
}
else
    c.status = action; saveState(); commentsScreen(); }); }
function appearanceScreen() { screen(title('Themes') + `<div class="panel" style="max-width:440px"><iframe src="index.html?preview=1" title="Winter Glow preview" style="width:100%;height:250px;border:0;pointer-events:none"></iframe><div class="panel-body"><h2>Active: Winter Glow</h2><a class="button-primary" href="${url('customize')}">Customize</a> <a class="button" href="${url('menus')}">Menus</a></div></div>`); }
function customize() {
    const controls = (name, value, label, kind = 'text') => `<label class="control">${esc(label)}${kind === 'checkbox' ? `<input type="checkbox" name="${name}" ${value ? 'checked' : ''}>` : kind === 'textarea' ? area(name, value, 5) : input(name, value, kind)}</label>`;
    document.body.innerHTML = `<div class="customizer"><aside class="customizer-side"><div class="customizer-bar"><a href="${url('appearance')}" aria-label="Close customizer">✕</a><button class="button-primary" id="publish-customizer">Publish</button></div><div style="padding:14px">You are customizing<br><strong style="font-size:19px">${esc(state.site.title)}</strong><p>Active theme: Winter Glow</p></div><form id="customizer-form"><details><summary>Site Identity</summary>${controls('site_title', state.site.title, 'Site Title')}${controls('site_tagline', state.site.tagline, 'Tagline')}<div class="control">Logo${imagePicker('custom_logo', mod('custom_logo'), 'Select logo', 'Remove')}</div>${controls('header_text', mod('header_text'), 'Display Site Title and Tagline', 'checkbox')}<div class="control">Site Icon${imagePicker('site_icon', state.site.icon, 'Select site icon', 'Remove')}</div></details><details><summary>Navbar Settings</summary>${controls('wing_navbar_fixed', mod('wing_navbar_fixed'), 'Fixed Navbar', 'checkbox')}${controls('wing_navbar_transparent', mod('wing_navbar_transparent'), 'Transparent Navbar', 'checkbox')}${controls('wing_navbar_button--show_button', mod('wing_navbar_button--show_button'), 'Show Button', 'checkbox')}${controls('wing_navbar_button--text', mod('wing_navbar_button--text', 'Contact Us'), 'Button Text')}${controls('wing_navbar_button--link', mod('wing_navbar_button--link', '#wing-contact'), 'Button Link')}</details><details><summary>Color Scheme</summary>${controls('wing_theme_color_primary', mod('wing_theme_color_primary', '#0d6efd'), 'Primary', 'color')}${controls('wing_theme_color_secondary', mod('wing_theme_color_secondary', '#0dcaf0'), 'Secondary', 'color')}${controls('wing_theme_color_background', mod('wing_theme_color_background', '#e7f1ff'), 'Background', 'color')}</details><details><summary>Copyright</summary>${controls('wing_copyright_text', mod('wing_copyright_text', '2022 Winter Glow. All Rights Reserved. Designed by FD Code Studio.'), 'Copyright', 'textarea')}</details><details><summary>Menus</summary><div class="control">${link('Manage Primary Menu', 'menus')}</div></details><details><summary>Homepage Settings</summary><div class="control">${link('Manage Pages', 'list', 'page')}</div></details></form><div class="preview-controls"><button class="button" data-width="100%" aria-label="Desktop preview">Desktop</button><button class="button" data-width="768px" aria-label="Tablet preview">Tablet</button><button class="button" data-width="375px" aria-label="Mobile preview">Mobile</button></div></aside><div class="customizer-preview"><iframe src="index.html?preview=1" title="Live preview"></iframe></div></div>`;
    const update = () => { const f = new FormData(document.querySelector('#customizer-form')); const mods = clone(state.mods); for (const el of document.querySelectorAll('#customizer-form [name]')) {
        if (el.name.startsWith('site_'))
            continue;
        mods[el.name] = el.type === 'checkbox' ? el.checked : f.get(el.name);
    } const site = { ...state.site, title: f.get('site_title'), tagline: f.get('site_tagline'), icon: +f.get('site_icon') || 0 }; sessionStorage.setItem('winterglow-customizer-preview', JSON.stringify({ mods, site })); document.querySelector('iframe').src = 'index.html?preview=1&customizer=1'; return { mods, site }; };
    let timer;
    document.querySelector('#customizer-form').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(update, 200); });
    document.querySelector('#customizer-form').addEventListener('change', update);
    wireMedia();
    document.querySelector('#publish-customizer').onclick = () => { const draft = update(); state.mods = draft.mods; state.site = draft.site; if (saveState()) {
        document.querySelector('#publish-customizer').textContent = 'Published';
        setTimeout(() => document.querySelector('#publish-customizer').textContent = 'Publish', 1200);
    } };
    document.querySelectorAll('[data-width]').forEach(b => b.onclick = () => document.querySelector('iframe').style.width = b.dataset.width);
}
if (!loggedIn())
    location.replace('wp-login.html?next=' + encodeURIComponent('admin.html' + location.search));
else
    start();
