'use strict';
const STORE_KEY = 'winterglow-demo-v1';
const SESSION_KEY = 'winterglow-demo-login';
const clone = value => JSON.parse(JSON.stringify(value));
function loadState() {
    try {
        const data = JSON.parse(localStorage.getItem(STORE_KEY));
        if (data && data.items && data.settings)
            return data;
    }
    catch (_) { }
    return clone(DEMO_SEED);
}
let state = loadState();
if (!state.installedAt) {
    state.installedAt = Date.now();
    saveState();
}
function trialDays() { return Math.max(0, 30 - Math.floor((Date.now() - state.installedAt) / 86400000)); }
function licenseActive() { return state.license ? state.license.status === 'active' : Date.now() - state.installedAt <= 30 * 86400000; }
function saveState() { try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    return true;
}
catch (_) {
    alert('Browser storage is full or unavailable. Remove large uploads and try again.');
    return false;
} }
function loggedIn() { return sessionStorage.getItem(SESSION_KEY) === 'admin' || localStorage.getItem(SESSION_KEY) === 'admin'; }
function nextId() { return Math.max(100, ...[...state.media, ...state.menu, ...state.pages, ...state.posts, ...Object.values(state.items).flat(), ...state.comments].map(x => +x.id || 0)) + 1; }
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
function safeUrl(value) { const v = String(value || '').trim(); return /^(?:javascript|vbscript|data):/i.test(v) || v.startsWith('//') ? '#' : v || '#'; }
function mediaSrc(id) { return state.media.find(m => +m.id === +id)?.src || ''; }
function img(id, cls, alt = '') { const src = mediaSrc(id); return src ? `<img src="${esc(src)}" class="${esc(cls)}" alt="${esc(alt)}">` : ''; }
function cfg(id) { return state.config.find(c => c.id === id); }
function items(id) { return (state.items[id] || []).filter(x => x.status === 'publish'); }
function active(id) { return !!state.settings.sections[id]; }
function mod(k, fallback = '') { return state.mods[k] ?? fallback; }
function restoreDemo() {
    const original = clone(DEMO_SEED);
    for (const m of original.media)
        if (!state.media.some(x => x.id === m.id))
            state.media.push(m);
    for (const [key, list] of Object.entries(original.items)) {
        state.items[key] ||= [];
        for (const item of list) {
            const found = state.items[key].find(x => x.key === item.key);
            if (!found)
                state.items[key].push(item);
            else if (!found.image)
                found.image = item.image;
        }
    }
    for (const key of ['pages', 'menu'])
        for (const item of original[key])
            if (!state[key].some(x => x.key === item.key))
                state[key].push(item);
    state.settings = original.settings;
    state.sections = original.sections;
    Object.assign(state.mods, original.mods);
    saveState();
}
