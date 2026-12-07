/* =====================================================================
   CCSCR — application logic (vanilla JS, ES2020+)
   Hash routing · demo persistence · optional REST API · Gemini assistant
   ===================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     0. Configuration & tiny helpers
     ------------------------------------------------------------------ */
  const CONFIG = Object.assign(
    { API_BASE: '', DEMO_MODE: true, GOOGLE_CLIENT_ID: '' },
    window.CCSCR_CONFIG || {}
  );
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const KEYS = {
    auth:  'ccscr.auth.v1',
    demo:  'ccscr.demo.v1',
    theme: 'ccscr.theme.v1',
    ai:    'ccscr.ai.v1'
  };

  const ICONS = {
    users:      '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.2 2.7-5.2 6-5.2s6 2 6 5.2"/><path d="M16 5.5a3 3 0 0 1 0 5.6M17 15c2.4.5 4 2.2 4 5"/>',
    notice:     '<path d="M6 3h12a1 1 0 0 1 1 1v17l-3-2-4 2-4-2-3 2V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h6"/>',
    message:    '<path d="M21 12a8 8 0 0 1-8 8H7l-4 2 1.2-4A8 8 0 1 1 21 12z"/><path d="M8 11h8M8 15h5"/>',
    file:       '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    heart:      '<path d="M12 20s-7-4.5-7-9.5A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.5C19 15.5 12 20 12 20z"/>',
    reply:      '<path d="M9 10L4 15l5 5"/><path d="M4 15h9a7 7 0 0 0 7-7V5"/>',
    comment:    '<path d="M20 12a7.5 7.5 0 0 1-7.5 7.5H8l-4 2 1.1-3.7A7.5 7.5 0 1 1 20 12z"/><path d="M8.5 11.5h7M8.5 15h4.5"/>',
    forward:    '<path d="M15 10l5 5-5 5"/><path d="M20 15h-9a7 7 0 0 1-7-7V5"/>',
    more:       '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    image:      '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5-5 5-3-3-5 5"/>',
    clip:       '<path d="M20 11.5l-8 8a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.6 1.6 0 0 1-2.3-2.3l7.8-7.8"/>',
    send:       '<path d="M4 12l16-8-6 16-3-6-7-2z"/>',
    trash:      '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    close:      '<path d="M6 6l12 12M18 6L6 18"/>',
    grid:       '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    list:       '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    zoom:       '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    download:   '<path d="M12 3v12m0 0l4-4m-4 4l-4-4M4 19h16"/>',
    search:     '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    shield:     '<path d="M12 3l7 3v5c0 4.4-3 8.2-7 10-4-1.8-7-5.6-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
    mail:       '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    check:      '<path d="M5 12l4 4L19 6"/>',
    spark:      '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.6 1.6L21 18l-1.4.4L19 20l-.6-1.6L17 18l1.4-.4L19 16z"/>',
    plus:       '<path d="M12 5v14M5 12h14"/>',
    logout:     '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 16l4-4-4-4M19 12H9"/>',
    copy:       '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    note:       '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    back:       '<path d="M15 18l-6-6 6-6"/>',
    checks:     '<path d="M1 12l4 4L13 6"/><path d="M9 16l3 3 11-13"/>',
    link:       '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
    pin:        '<path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'
  };
  function icon(name, extra) {
    return '<svg ' + (extra ? extra + ' ' : '') + 'viewBox="0 0 24 24" aria-hidden="true" fill="none" ' +
      'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      (ICONS[name] || '') + '</svg>';
  }

  function roleLabel(r) { r = String(r || 'member').toLowerCase(); return r === 'admin' ? 'Admin' : r === 'teacher' ? 'Teacher' : 'Student'; }
  const esc = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const uid = (prefix) => prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const ago = (iso) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const s = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
    if (s < 50) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + 'm ago';
    if (s < 86400) return Math.floor(s / 3600) + 'h ago';
    if (s < 172800) return 'yesterday';
    if (s < 604800) return Math.floor(s / 86400) + 'd ago';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined });
  };
  const fullTime = (iso) => {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? '' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  };
  const clock = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const apiBase = () => String(CONFIG.API_BASE || '').replace(/\/$/, '');
  const isAdmin = (user) => !!user && (user.role === 'admin' || /admin/i.test(user.email || ''));
  const safeGet = (key, fallback) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (_) { return fallback; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* storage may be unavailable */ } };

  /* Inline, dependency-free SVG assets -------------------------------- */
  function avatarURI(name, seed) {
    const l1 = 26 + (seed % 5) * 5;
    const l2 = l1 + 12;
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="hsl(0 0% ' + l2 + '%)"/>' +
          '<stop offset="1" stop-color="hsl(0 0% ' + l1 + '%)"/>' +
        '</linearGradient></defs>' +
        '<rect width="96" height="96" fill="url(#g)"/>' +
        '<circle cx="48" cy="38" r="20" fill="rgba(255,255,255,.08)"/>' +
        '<text x="48" y="55" text-anchor="middle" font-family="Inter,Arial,sans-serif" ' +
          'font-size="30" font-weight="700" fill="rgba(255,255,255,.92)">' + esc(initials(name)) + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function imageURI(label, seed) {
    const a = 16 + (seed % 3) * 5;
    const b = a + 9;
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="880" height="500" viewBox="0 0 880 500">' +
        '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="hsl(0 0% ' + b + '%)"/>' +
          '<stop offset="1" stop-color="hsl(0 0% ' + a + '%)"/>' +
        '</linearGradient></defs>' +
        '<rect width="880" height="500" fill="url(#bg)"/>' +
        '<circle cx="700" cy="90" r="190" fill="rgba(255,255,255,.045)"/>' +
        '<circle cx="140" cy="440" r="240" fill="rgba(0,0,0,.08)"/>' +
        '<path d="M0 400L220 250 370 350 560 180 880 420V500H0Z" fill="rgba(255,255,255,.045)"/>' +
        '<rect x="26" y="26" width="112" height="32" rx="16" fill="rgba(255,255,255,.1)"/>' +
        '<text x="82" y="47" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="14" ' +
          'letter-spacing="2" font-weight="700" fill="rgba(255,255,255,.78)">CCSCR</text>' +
        '<text x="440" y="258" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="34" ' +
          'font-weight="600" fill="rgba(255,255,255,.9)">' + esc(label) + '</text>' +
        '<text x="440" y="292" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="16" ' +
          'fill="rgba(255,255,255,.5)">Carmichael Collegiate community</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  /* ------------------------------------------------------------------
     2. State & persistence
     ------------------------------------------------------------------ */
  const state = {
    token: '',
    user: null,
    theme: 'dark',
    offline: false,
    fallbackNotified: false,
    lastSyncError: '',
    users: [], posts: [], threads: [],
    activeConv: null,
    threadOpen: false,    // mobile: showing a conversation vs list
    route: '#/dashboard',
    gallery: false,
    peopleQuery: '',
    openPanel: null,      // e.g. 'reply:p1' | 'forward:m3'
    openMenu: null,
    composerAttachments: [],
    messageAttachments: [],
    noteAttachments: [],
    aiOpen: false,
    aiHistory: [],
    aiPending: null,      // AI fill action waiting for a page to render
    aiSettings: { tone: 'concise', autoNav: true, suggestions: true }
  };

  /* ------------------------------------------------------------------
     Offline-first sync queue
     Every change is applied instantly to the UI AND stored in a local
     queue; a background flusher sends it to the server + Cloudinary as
     soon as there is internet, then re-pulls the server truth so every
     device sees the same data. Local storage is only a cache + safety
     net — the database is the source of truth.
  ------------------------------------------------------------------ */
  const QUEUE_KEY = 'ccscr.queue.v1';
  const CACHE_KEY = 'ccscr.cache.v1';
  const sync = { queue: [], flushing: false, pendingFiles: [], lastSnapshot: '' };

  function loadQueue() { sync.queue = safeGet(QUEUE_KEY, []) || []; }
  function saveQueue() {
    // Persist a copy without in-memory Blobs. File uploads keep their data URL
    // where small; anything bigger stays in memory and is retried while the app
    // is open, then synced to Cloudinary + the database.
    try {
      const slim = sync.queue.map(op => {
        const clone = Object.assign({}, op);
        if (clone.attachments) {
          clone.attachments = clone.attachments.map(a => {
            const c = Object.assign({}, a);
            delete c.file;
            if (c.url && c.url.startsWith('data:') && c.url.length > 1_500_000) delete c.url;
            return c;
          });
        }
        return clone;
      });
      localStorage.setItem(QUEUE_KEY, JSON.stringify(slim));
    } catch (_) { /* storage may be full */ }
  }

  let flushTimer = null;
  function enqueue(op) {
    op.id = op.id || uid('op');
    sync.queue.push(op);
    saveQueue();
    // local-first: render now, push to server + cloud + database a moment later
    if (flushTimer) clearTimeout(flushTimer);
    flushTimer = setTimeout(() => flushQueue(), 250);
  }

  function pendingSnapshot() {
    return sync.queue.length;
  }

  async function flushQueue() {
    if (sync.flushing || !useApi() || !navigator.onLine) return;
    sync.flushing = true;
    try {
      while (sync.queue.length) {
        const op = sync.queue[0];
        await execOp(op);
        sync.queue.shift();
        saveQueue();
      }
      state.offline = false;
      await syncFromAPI(true);
    } catch (err) {
      state.offline = true;
      // Keep the op in place; retried on reconnect / next action.
    } finally {
      sync.flushing = false;
      updateChrome();
    }
  }

  async function execOp(op) {
    switch (op.op) {
      case 'post':
      case 'note': {
        const fd = new FormData();
        fd.append('text', op.text || '');
        if (op.title) fd.append('title', op.title);
        if (op.kind || op.op === 'note') fd.append('kind', op.kind || (op.op === 'note' ? 'note' : 'post'));
        if (op.notice) fd.append('notice', 'true');
        await attachFiles(fd, op.attachments);
        await api('POST', '/api/posts', fd, true);
        break;
      }
      case 'post-like': await api('POST', '/api/posts/' + encodeURIComponent(op.target) + '/like'); break;
      case 'post-reply': await api('POST', '/api/posts/' + encodeURIComponent(op.target) + '/reply', { text: op.text }); break;
      case 'post-forward': await api('POST', '/api/posts/' + encodeURIComponent(op.target) + '/forward', { toUserId: op.toUserId || null, text: op.text || '' }); break;
      case 'post-delete': await api('DELETE', '/api/posts/' + encodeURIComponent(op.target)); break;
      case 'message': {
        const fd = new FormData();
        fd.append('to', op.to);
        if (op.text) fd.append('text', op.text);
        await attachFiles(fd, op.attachments);
        await api('POST', '/api/messages', fd, true);
        break;
      }
      case 'msg-like': await api('POST', '/api/messages/' + encodeURIComponent(op.target) + '/like'); break;
      case 'msg-reply': await api('POST', '/api/messages/' + encodeURIComponent(op.target) + '/reply', { text: op.text }); break;
      case 'msg-forward': await api('POST', '/api/messages/' + encodeURIComponent(op.target) + '/forward', { to: op.toUserId }); break;
      case 'profile': await api('PATCH', '/api/users/me', { name: op.name, bio: op.bio, avatar: op.avatar }); break;
      default: break;
    }
  }

  async function attachFiles(fd, attachments) {
    for (const a of (attachments || [])) {
      if (a.file) { fd.append('file', a.file, a.name || 'attachment'); continue; }
      if (a.url && a.url.startsWith('data:')) { fd.append('file', dataURLtoBlob(a.url), a.name || 'attachment'); continue; }
      // already-uploaded server attachments are not re-uploaded
    }
  }

  function dataURLtoBlob(dataURL) {
    const [meta, b64] = String(dataURL).split(',');
    const mime = (meta.match(/:(.*?);/) || [])[1] || 'application/octet-stream';
    const bin = atob(b64 || '');
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([u8], { type: mime });
  }

  /* cached local copy for instant paint + offline reading */
  function loadCache() {
    const c = safeGet(CACHE_KEY, null);
    state.users = (c && Array.isArray(c.users)) ? c.users : [];
    state.posts = (c && Array.isArray(c.posts)) ? c.posts : [];
    state.threads = (c && Array.isArray(c.threads)) ? c.threads : [];
  }
  function persistDemo() {
    safeSet(CACHE_KEY, { users: state.users, posts: state.posts, threads: state.threads });
  }
  function loadAuth() {
    const a = safeGet(KEYS.auth, null);
    if (a && a.user) { state.token = a.token || ''; state.user = a.user; }
  }
  function saveAuth() { safeSet(KEYS.auth, { token: state.token, user: state.user }); }
  function loadSettings() {
    const t = localStorage.getItem(KEYS.theme);
    state.theme = (t === 'light' || t === 'dark') ? t : 'dark';
    const ai = safeGet(KEYS.ai, null);
    if (ai) state.aiSettings = Object.assign(state.aiSettings, ai);
  }
  const useApi = () => !!apiBase();

  function findUser(id) {
    return state.users.find(u => u.id === id) || {
      id: id, name: 'Student', email: '', avatar: avatarURI('Student', 0), role: 'member'
    };
  }
  function findPost(id) { return state.posts.find(p => p.id === id); }
  function findThread(userId) {
    let t = state.threads.find(x => x.userId === userId);
    if (!t) { t = { id: uid('t'), userId: userId, messages: [] }; state.threads.push(t); }
    return t;
  }

  /* ------------------------------------------------------------------
     3. Notifications & theme
     ------------------------------------------------------------------ */
  function toast(message, type) {
    const stack = $('#toast-stack');
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' toast--' + type : '');
    el.innerHTML = '<span class="toast__dot"></span><span>' + esc(message) + '</span>';
    stack.appendChild(el);
    const remove = () => { el.classList.add('is-out'); setTimeout(() => el.remove(), 260); };
    setTimeout(remove, 4200);
    el.addEventListener('click', remove);
  }
  function flagFallback(message) {
    state.offline = true;
    if (!state.fallbackNotified) {
      toast(message || 'You’re offline. Changes are saved locally and will sync automatically.', 'error');
      state.fallbackNotified = true;
    }
    updateChrome();
  }
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(KEYS.theme, theme); } catch (_) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#09090b' : '#f6f6f7');
    const themeIcon = $('#theme-icon');
    if (themeIcon) themeIcon.innerHTML = theme === 'dark'
      ? '<path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5 8.5 8.5 0 1 0 20.5 14.3z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>';
  }

  /* ------------------------------------------------------------------
     4. API layer
     ------------------------------------------------------------------ */
  async function api(method, path, body, isForm) {
    if (!apiBase()) throw new Error('No API configured');
    const headers = {};
    if (state.token) headers.Authorization = 'Bearer ' + state.token;
    if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch(apiBase() + path, {
      method: method,
      headers: headers,
      body: isForm ? body : (body !== undefined ? JSON.stringify(body) : undefined)
    });
    if (!res.ok) {
      let msg = 'HTTP ' + res.status;
      try { const j = await res.json(); if (j && j.error) msg = j.error; } catch (_) {}
      throw new Error(msg);
    }
    return res.json();
  }
  function formDataFrom(text, attachments, extra) {
    const fd = new FormData();
    if (text) fd.append('text', text);
    Object.keys(extra || {}).forEach(k => { if (extra[k] != null) fd.append(k, extra[k]); });
    (attachments || []).forEach((a, i) => {
      if (a.file) fd.append('file', a.file, a.name || ('attachment-' + i));
    });
    return fd;
  }
  function dataSnapshot() {
    try { return JSON.stringify({ u: state.users, p: state.posts, t: state.threads }); } catch (_) { return ''; }
  }
  async function syncFromAPI(quiet) {
    if (!useApi() || !navigator.onLine) return;
    try {
      const [usersRes, postsRes] = await Promise.all([api('GET', '/api/users'), api('GET', '/api/posts')]);
      if (Array.isArray(usersRes.users)) state.users = usersRes.users;
      if (Array.isArray(postsRes.posts)) state.posts = postsRes.posts;
      const before = dataSnapshot();
      await Promise.all(state.users.filter(u => u.id !== (state.user && state.user.id)).map(async (u) => {
        try {
          const r = await api('GET', '/api/messages?with=' + encodeURIComponent(u.id));
          const t = findThread(u.id);
          t.messages = Array.isArray(r.messages) ? r.messages : [];
        } catch (_) { /* individual conversation failure is not fatal */ }
      }));
      state.offline = false;
      persistDemo();
      const snap = dataSnapshot();
      if (quiet) {
        if (snap !== sync.lastSnapshot) { sync.lastSnapshot = snap; safeRerender(); }
      } else { sync.lastSnapshot = snap; }
      updateChrome();
    } catch (err) {
      state.offline = true;
      updateChrome();
      if (!quiet) flagFallback();
    }
  }

  /* Quiet realtime refresh — re-renders only when something actually changed */
  let pollTimer = null;
  function startRealtime() {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(() => {
      if (state.user && document.visibilityState === 'visible' && navigator.onLine && !sync.flushing && !sync.queue.length) syncFromAPI(true);
    }, 8000);
  }

  /* ------------------------------------------------------------------
     5. Auth
     ------------------------------------------------------------------ */
  let authMode = 'login';

  function setAuthMode(mode) {
    authMode = mode;
    $$('.auth-tab').forEach(b => {
      const on = b.dataset.tab === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    $('#auth-title').textContent = mode === 'login' ? 'Welcome back' : 'Join the community';
    $('#auth-subtitle').textContent = mode === 'login'
      ? 'Login to continue to your community.'
      : 'Create your Carmichael Collegiate account.';
    $('#auth-submit').textContent = mode === 'login' ? 'Login' : 'Create account';
    $('#name-field').hidden = mode !== 'register';
    $('#auth-password').setAttribute('autocomplete', mode === 'login' ? 'current-password' : 'new-password');
    $('#auth-error').hidden = true;
  }

  async function authenticate(payload, mode) {
    const errEl = $('#auth-error');
    errEl.hidden = true;
    const btn = $('#auth-submit');
    btn.disabled = true;
    btn.textContent = 'Please wait…';
    try {
      // Account creation + login always go straight to the server — never saved locally.
      if (!useApi()) throw new Error('Server not configured');
      const res = await api('POST', mode === 'register' ? '/api/auth/register' : '/api/auth/login', payload);
      state.token = res.token || '';
      state.user = res.user || { email: payload.email };
      saveAuth();
      await syncFromAPI();
      await flushQueue();
      enterApp();
      toast('Welcome, ' + String(state.user.name || 'there').split(' ')[0] + '!', 'success');
    } catch (error) {
      errEl.textContent = error && error.message ? error.message : 'Could not reach the server. Please try again.';
      errEl.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = mode === 'login' ? 'Login' : 'Create account';
    }
  }

  function handleAuthSubmit(event) {
    event.preventDefault();
    const email = $('#auth-email').value.trim();
    const password = $('#auth-password').value;
    const name = $('#auth-name').value.trim();
    const errEl = $('#auth-error');
    if (!email || !password || (authMode === 'register' && !name)) {
      errEl.textContent = 'Please complete all required fields.';
      errEl.hidden = false;
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      errEl.textContent = 'Please enter a valid email address.';
      errEl.hidden = false;
      return;
    }
    authenticate(authMode === 'register' ? { name: name, email: email, password: password } : { email: email, password: password }, authMode);
  }

  function logout() {
    state.user = null;
    state.token = '';
    state.aiOpen = false;
    state.aiHistory = [];
    safeSet(KEYS.auth, { token: '', user: null });
    $('#ai-panel').classList.add('is-hidden');
    $('#ai-fab').classList.add('is-hidden');
    $('#app-shell').classList.add('is-hidden');
    $('#auth-screen').classList.remove('is-hidden');
    setAuthMode('login');
    location.hash = '#/login';
    toast('You have been signed out.');
  }

  function initGoogle() {
    const clientId = String(CONFIG.GOOGLE_CLIENT_ID || '').trim();
    const fallback = $('#google-fallback');
    if (!clientId) return; // disabled state with tooltip is already in the markup
    const setup = () => {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            try {
              if (!useApi()) throw new Error('Server not configured');
              const res = await api('POST', '/api/auth/google', { idToken: response.credential });
              state.token = res.token || '';
              state.user = res.user;
              saveAuth();
              await syncFromAPI();
              await flushQueue();
              enterApp();
              toast('Signed in with Google.', 'success');
            } catch (err) {
              toast('Google sign-in failed. Please try again.', 'error');
            }
          }
        });
        fallback.hidden = true;
        $('#google-tooltip').hidden = true;
        window.google.accounts.id.renderButton($('#google-slot'), {
          theme: 'outline',
          size: 'large', shape: 'pill', width: 340, text: 'continue_with'
        });
      } catch (err) {
        toast('Google sign-in could not be initialised.', 'error');
      }
    };
    if (window.google && window.google.accounts && window.google.accounts.id) { setup(); return; }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = setup;
    script.onerror = () => toast('Google Identity Services could not be loaded.', 'error');
    document.head.appendChild(script);
  }

  /* ------------------------------------------------------------------
     6. Shared render helpers
     ------------------------------------------------------------------ */
  function avatarImg(user, cls) {
    return '<img class="avatar ' + (cls || '') + '" src="' + esc((user && user.avatar) || avatarURI((user && user.name) || '?', 0)) +
      '" alt="' + esc((user && user.name) || 'Avatar') + '" />';
  }
  function attachmentHTML(a) {
    const isImage = a.resourceType === 'image' || /\.(png|jpe?g|gif|webp|svg)$/i.test(a.name || '');
    if (isImage) {
      return '<img class="post__image" src="' + esc(a.url) + '" alt="' + esc(a.name || 'Attached image') +
        '" data-action="view-image" data-url="' + esc(a.url) + '" loading="lazy" />';
    }
    return '<div class="file-chip"><span class="file-chip__icon">' + icon('file') + '</span>' +
      '<span><span class="file-chip__name">' + esc(a.name || 'Attachment') + '</span>' +
      '<span class="file-chip__sub">' + esc((a.format || 'file').toUpperCase()) +
      (a.bytes ? ' · ' + (a.bytes / 1024).toFixed(0) + ' KB' : '') + '</span></span>' +
      '<a href="' + esc(a.url) + '" target="_blank" rel="noopener" aria-label="Open ' + esc(a.name || 'file') + '">' + icon('download') + '</a></div>';
  }
  function attachmentsHTML(list, grid) {
    if (!list || !list.length) return '';
    return '<div class="post__attachments' + (grid && list.length > 1 ? ' is-grid' : '') + '">' +
      list.map(attachmentHTML).join('') + '</div>';
  }

  /* ------------------------------------------------------------------
     7. Page: Dashboard
     ------------------------------------------------------------------ */
  function renderDashboard() {
    const me = state.user || {};
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const posts = state.posts.filter(p => p.kind !== 'note');
    const notes = state.posts.filter(p => p.kind === 'note');
    const notices = state.posts.filter(p => p.kind !== 'note' && (p.notice || (p.author && p.author.role === 'admin'))).slice(0, 4);
    const msgCount = state.threads.reduce((n, t) => n + t.messages.length, 0);
    const photos = state.posts.reduce((acc, p) => acc.concat((p.attachments || []).filter(a => a.resourceType === 'image' || /\.(png|jpe?g|gif|webp)$/i.test(a.name || ''))), []).slice(0, 8);
    const stats = [
      { label: 'Students', num: state.users.length, icon: 'users', trend: 'Active' },
      { label: 'Published notices', num: notices.length, icon: 'notice', trend: 'This term' },
      { label: 'Messages', num: msgCount, icon: 'message', trend: 'In your threads' },
      { label: 'Shared notes', num: notes.length, icon: 'note', trend: 'Study materials' }
    ];
    const recentPeople = state.users.filter(u => u.id !== me.id).slice(0, 4);
    const pinned = state.posts.find(p => p.notice) || notices[0] || null;

    return '<div class="page">' +
      (pinned ? '<div class="notice-banner card" data-action="navigate" data-route="#/notices" role="button" tabindex="0">' +
        icon('notice') + '<div><strong>' + esc(firstLine(pinned.text) || 'Official notice') + '</strong>' +
        '<p class="tiny muted">' + esc(String(pinned.text || '').slice(0, 160)) + '</p></div>' +
        '<span class="pill">Notice</span></div>' : '') +
      '<div class="greeting-band"><div><h1>' + greeting + ', ' + esc(String(me.name || 'there').split(' ')[0]) + '.</h1>' +
      '<p>Here is what is happening across Carmichael Collegiate today.</p></div>' +
      '<span class="pill">' + new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + '</span></div>' +

      '<div class="stats">' + stats.map(s =>
        '<div class="card stat"><div class="stat__top"><div class="stat__icon">' + icon(s.icon) + '</div>' +
        '<span class="stat__trend">' + esc(s.trend) + '</span></div>' +
        '<div class="stat__num">' + s.num + '</div><div class="stat__label">' + esc(s.label) + '</div></div>'
      ).join('') + '</div>' +

      '<div class="dash-grid"><div class="feed">' +
        renderComposer() +
        '<div class="card card__head"><h3>Community activity</h3>' +
          '<div class="segmented segmented--icons" role="group" aria-label="Post layout">' +
            '<button data-action="gallery-mode" data-mode="list" class="' + (state.gallery ? '' : 'is-active') + '" aria-label="List view" title="List view">' + icon('list') + '</button>' +
            '<button data-action="gallery-mode" data-mode="grid" class="' + (state.gallery ? 'is-active' : '') + '" aria-label="Gallery view" title="Gallery view">' + icon('grid') + '</button>' +
          '</div></div>' +
        (posts.length ? posts.map(postHTML).join('') : emptyState('Nothing published yet', 'Be the first to share an update.')) +
      '</div>' +

      '<aside class="side-stack">' +
        '<div class="card"><div class="card__head"><h3>Latest notices</h3><a href="#/notices" data-action="navigate" data-route="#/notices" class="tiny muted">View all</a></div>' +
        '<div class="card__body"><div class="mini-list">' + (notices.length ? notices.map(p =>
          '<a class="mini-person" href="#/notices" data-action="navigate" data-route="#/notices">' + icon('notice') +
          '<div><strong>' + esc(firstLine(p.text) || 'Notice') + '</strong><small>' + esc((p.author && p.author.name) || 'Staff') + ' · ' + ago(p.createdAt) + '</small></div></a>'
        ).join('') : '<p class="tiny muted">No notices yet.</p>') + '</div></div></div>' +

        '<div class="card"><div class="card__head"><h3>Shared photos</h3><a href="#/notes" data-action="navigate" data-route="#/notes" class="tiny muted">View all</a></div>' +
        '<div class="card__body">' + (photos.length ? '<div class="photo-strip">' + photos.map(a =>
          '<img src="' + esc(a.url) + '" alt="' + esc(a.name || '') + '" data-action="view-image" data-url="' + esc(a.url) + '" loading="lazy" />'
        ).join('') + '</div>' : '<p class="tiny muted">No photos shared yet.</p>') + '</div></div>' +

        '<div class="card"><div class="card__head"><h3>Quick actions</h3></div><div class="card__body"><div class="quick-links">' +
          '<a class="quick-link" href="#/notices" data-action="navigate" data-route="#/notices">' + icon('notice') + ' Read latest notices</a>' +
          '<a class="quick-link" href="#/messages" data-action="navigate" data-route="#/messages">' + icon('message') + ' Open your inbox</a>' +
          '<a class="quick-link" href="#/notes" data-action="navigate" data-route="#/notes">' + icon('note') + ' Shared notes</a>' +
          '<a class="quick-link" href="#/people" data-action="navigate" data-route="#/people">' + icon('users') + ' Browse people</a>' +
          '<a class="quick-link" href="#/dashboard" data-action="new-post">' + icon('plus') + ' Write a post</a>' +
          (isAdmin(me) ? '<a class="quick-link" href="#/admin" data-action="navigate" data-route="#/admin">' + icon('shield') + ' Administration</a>' : '') +
        '</div></div></div>' +

        '<div class="card"><div class="card__head"><h3>Today</h3></div><div class="card__body">' +
          '<div class="mini-list">' +
            '<div class="mini-person">' + icon('pin') + '<div><strong>' + new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + '</strong><small>Current date</small></div></div>' +
            '<div class="mini-person">' + icon('notice') + '<div><strong>' + notices.length + ' notice' + (notices.length === 1 ? '' : 's') + '</strong><small>Published this term</small></div></div>' +
            '<div class="mini-person">' + icon('note') + '<div><strong>' + notes.length + ' shared note' + (notes.length === 1 ? '' : 's') + '</strong><small>Study materials</small></div></div>' +
            '<div class="mini-person">' + icon('message') + '<div><strong>' + msgCount + ' message' + (msgCount === 1 ? '' : 's') + '</strong><small>In your threads</small></div></div>' +
          '</div></div></div>' +

        '<div class="card"><div class="card__head"><h3>People online</h3><a href="#/people" data-action="navigate" data-route="#/people" class="tiny muted">View all</a></div>' +
        '<div class="card__body"><div class="mini-list">' + recentPeople.map(u =>
          '<div class="mini-person">' + avatarImg(u, 'avatar--sm') + '<div><strong>' + esc(u.name) + '</strong>' +
          '<small>' + esc(roleLabel(u.role)) + (u.online ? ' · online' : '') + '</small></div>' +
          (u.online ? '<span class="online-dot"></span>' : '') + '</div>'
        ).join('') + '</div></div></div>' +

        '<div class="card"><div class="card__head"><h3>Ask Leno Assist</h3></div><div class="card__body">' +
          '<p class="tiny muted" style="margin-top:0">Not sure where to go? Ask the assistant to take you there.</p>' +
          '<button class="btn btn--ghost btn--block" data-action="ai-toggle">' + icon('spark') + ' Open Leno Assist</button>' +
        '</div></div>' +
      '</aside></div></div>';
  }

  function renderComposer() {
    const me = state.user || {};
    const chips = state.composerAttachments.map((a, i) =>
      '<span class="attachment-chip">' + (a.resourceType === 'image' ? '<img src="' + esc(a.url) + '" alt="" />' : icon('file')) +
      '<span class="attachment-chip__name">' + esc(a.name) + '</span>' +
      '<button data-action="composer-remove" data-index="' + i + '" aria-label="Remove attachment">' + icon('close') + '</button></span>'
    ).join('');
    return '<div class="card composer"><div class="composer__top">' + avatarImg(me) +
      '<textarea id="composer-input" class="composer__input" placeholder="Share an update with the community…" aria-label="Write a post"></textarea></div>' +
      '<div id="composer-attachments" class="attachment-strip">' + chips + '</div>' +
      '<div class="composer__foot"><div class="composer__tools">' +
        '<button class="tool-btn tool-btn--icon" data-action="composer-attach" aria-label="Attach a file" title="Attach a file">' + icon('clip') + '</button>' +
        '<button class="tool-btn tool-btn--icon" data-action="composer-image" aria-label="Attach an image" title="Attach an image">' + icon('image') + '</button>' +
      '</div><button class="btn btn--primary btn--sm" data-action="composer-publish">' + icon('send') + ' Publish</button></div></div>';
  }

  /* ------------------------------------------------------------------
     8. Post card & interactions
     ------------------------------------------------------------------ */
  function postHTML(post) {
    const me = state.user || {};
    const liked = (post.likes || []).includes(me.id);
    const canDelete = (post.author && post.author.id === me.id) || isAdmin(me);
    const fkey = 'forward:' + post.id;
    const forwardPanel = state.openPanel === fkey ?
      '<div class="inline-panel"><p class="tiny muted" style="margin:0 0 8px">Forward this post to a student</p>' +
      '<div class="inline-panel__row"><select class="input" id="forward-user-' + esc(post.id) + '">' +
      state.users.filter(u => u.id !== me.id).map(u => '<option value="' + esc(u.id) + '">' + esc(u.name) + '</option>').join('') +
      '</select><input class="input" id="forward-text-' + esc(post.id) + '" placeholder="Add a note (optional)" />' +
      '<button class="btn btn--primary btn--sm btn--icon" data-action="post-forward-send" data-id="' + esc(post.id) + '" aria-label="Forward" title="Forward">' + icon('send') + '</button></div></div>' : '';
    const menuOpen = state.openMenu === post.id;
    const replies = (post.replies || []).map(r =>
      '<div class="reply">' + avatarImg(r.author, 'avatar--sm') + '<div class="reply__bubble"><strong>' + esc((r.author && r.author.name) || 'Member') +
      '</strong><p>' + esc(r.text) + '</p></div></div>'
    ).join('');

    return '<article class="card post" data-post="' + esc(post.id) + '">' +
      '<div class="post__head">' + avatarImg(post.author) +
        '<div class="post__meta"><strong>' + esc((post.author && post.author.name) || 'Student') +
        (post.notice ? '<span class="post__role">Official notice</span>' : '') + '</strong>' +
        '<small title="' + esc(fullTime(post.createdAt)) + '">' + esc(roleLabel(post.author && post.author.role)) + ' · ' + ago(post.createdAt) + '</small></div>' +
        '<div class="post__more-wrap"><button class="icon-btn" data-action="post-more" data-id="' + esc(post.id) + '" aria-label="More options" title="More options">' + icon('more') + '</button>' +
        (menuOpen ? '<div class="menu-pop">' +
          '<button data-action="post-copy-link" data-id="' + esc(post.id) + '" aria-label="Copy link" title="Copy link">' + icon('copy') + '</button>' +
          (canDelete ? '<button class="danger" data-action="post-delete" data-id="' + esc(post.id) + '" aria-label="Delete post" title="Delete post">' + icon('trash') + '</button>' : '') +
          '</div>' : '') + '</div></div>' +
      '<p class="post__text">' + esc(post.text) + '</p>' +
      attachmentsHTML(post.attachments, state.gallery) +
      '<div class="post__actions">' +
        '<button class="action-btn' + (liked ? ' is-liked' : '') + '" data-action="post-like" data-id="' + esc(post.id) + '" aria-label="Like" title="Like">' +
          icon('heart') + '<span>' + (post.likeCount || (post.likes || []).length || 0) + '</span></button>' +
        '<button class="action-btn" data-action="post-comment" data-id="' + esc(post.id) + '" aria-label="Comment" title="Comment">' + icon('comment') +
          '<span>' + ((post.replies || []).length || '') + '</span></button>' +
        '<button class="action-btn" data-action="post-forward" data-id="' + esc(post.id) + '" aria-label="Forward" title="Forward">' + icon('forward') +
          '<span>' + (post.forwards || '') + '</span></button>' +
        (canDelete ? '<button class="action-btn action-btn--danger" data-action="post-delete" data-id="' + esc(post.id) + '" aria-label="Delete post" title="Delete post">' + icon('trash') + '</button>' : '') +
      '</div>' + forwardPanel +
      ((post.replies || []).length ? '<div class="replies">' + replies + '</div>' : '') +
      '</article>';
  }

  async function togglePostLike(id) {
    const post = findPost(id);
    if (!post) return;
    const me = state.user;
    post.likes = post.likes || [];
    const i = post.likes.indexOf(me.id);
    if (i >= 0) post.likes.splice(i, 1); else post.likes.push(me.id);
    post.likeCount = post.likes.length;
    persistDemo();
    rerender();
    enqueue({ op: 'post-like', target: id });
  }
  async function publishPost() {
    const input = $('#composer-input');
    const text = input ? input.value.trim() : '';
    const attachments = state.composerAttachments.slice();
    if (!text && !attachments.length) { toast('Write something or attach a file first.', 'error'); return; }
    const post = {
      id: uid('p'), author: state.user, text: text, kind: 'post', title: '',
      attachments: attachments.map(a => Object.assign({}, a, { file: undefined })), likes: [], likeCount: 0,
      replies: [], forwards: 0, createdAt: new Date().toISOString(), notice: false, pending: true
    };
    state.posts.unshift(post);
    state.composerAttachments = [];
    if (input) input.value = '';
    persistDemo();
    rerender();
    toast('Published to the community feed.', 'success');
    enqueue({ op: 'post', kind: 'post', text: text, attachments: attachments.map(a => Object.assign({}, a)) });
  }
  async function sendReply(id) {
    const input = $('#reply-input-' + CSS.escape(id));
    const text = input ? input.value.trim() : '';
    if (!text) { toast('Please write a comment.', 'error'); return; }
    const post = findPost(id);
    if (!post) return;
    post.replies = post.replies || [];
    post.replies.push({ id: uid('r'), author: state.user, text: text, createdAt: new Date().toISOString() });
    state.openPanel = null;
    persistDemo();
    rerender();
    enqueue({ op: 'post-reply', target: id, text: text });
    const box = $('#comment-modal');
    if (box && box.classList.contains('is-on')) renderCommentsBox(id);
  }

  function openComments(id) {
    if (!findPost(id)) return;
    let box = $('#comment-modal');
    if (!box) {
      box = document.createElement('div');
      box.id = 'comment-modal';
      box.className = 'comment-modal';
      document.body.appendChild(box);
      box.addEventListener('click', (e) => {
        if (e.target === box || e.target.closest('[data-action="close-comments"]')) box.classList.remove('is-on');
      });
    }
    renderCommentsBox(id);
    box.classList.add('is-on');
    const input = $('#reply-input-' + CSS.escape(id));
    if (input) input.focus();
  }

  function renderCommentsBox(id) {
    const box = $('#comment-modal');
    const post = findPost(id);
    if (!box || !post) return;
    const comments = (post.replies || []).map(r =>
      '<div class="comment">' + avatarImg(r.author, 'avatar--sm') +
      '<div class="comment__body"><div class="comment__head"><strong>' + esc((r.author && r.author.name) || 'Member') + '</strong>' +
      '<time title="' + esc(fullTime(r.createdAt)) + '">' + esc(ago(r.createdAt)) + '</time></div>' +
      '<p>' + esc(r.text) + '</p></div></div>').join('') ||
      '<p class="tiny muted" style="margin:0">No comments yet. Start the conversation.</p>';
    box.innerHTML = '<div class="comment-modal__card" role="dialog" aria-modal="true" aria-label="Comments">' +
      '<div class="comment-modal__head"><strong>Comments</strong><span class="tiny muted">' + (post.replies || []).length + ' on this post</span>' +
      '<button class="icon-btn" data-action="close-comments" aria-label="Close comments">' + icon('close') + '</button></div>' +
      '<div class="comment-modal__list">' + comments + '</div>' +
      '<div class="comment-modal__foot"><input class="input" id="reply-input-' + esc(id) +
      '" placeholder="Write a comment…" aria-label="Write a comment" />' +
      '<button class="btn btn--primary btn--sm" data-action="post-reply-send" data-id="' + esc(id) + '" aria-label="Add comment">' + icon('send') + '</button></div></div>';
  }
  async function sendForward(id) {
    const to = ($('#forward-user-' + CSS.escape(id)) || {}).value || '';
    const note = ($('#forward-text-' + CSS.escape(id)) || {}).value || '';
    const post = findPost(id);
    if (!post || !to) return;
    post.forwards = (post.forwards || 0) + 1;
    const forwarded = {
      id: uid('p'), author: state.user,
      text: '↻ Forwarded from ' + ((post.author && post.author.name) || 'a member') + ' to ' + findUser(to).name +
            (note ? '\n' + note : '') + '\n\n' + post.text,
      attachments: (post.attachments || []).slice(), likes: [], likeCount: 0, replies: [], forwards: 0,
      createdAt: new Date().toISOString(), notice: false
    };
    state.posts.unshift(forwarded);
    state.openPanel = null;
    persistDemo();
    rerender();
    toast('Post forwarded to ' + findUser(to).name + '.', 'success');
    enqueue({ op: 'post-forward', target: id, toUserId: to, text: note });
  }
  async function deletePost(id) {
    state.posts = state.posts.filter(p => p.id !== id);
    state.openMenu = null;
    persistDemo();
    rerender();
    toast('Post deleted.');
    enqueue({ op: 'post-delete', target: id });
  }

  /* ------------------------------------------------------------------
     9. Page: Notices
     ------------------------------------------------------------------ */
  function renderNotices() {
    const notices = state.posts.filter(p => p.kind !== 'note' && (p.notice || (p.author && (p.author.role === 'admin' || p.author.role === 'teacher'))))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const list = notices.length ? '<div class="notice-list">' + notices.map(p =>
      '<article class="card notice"><div class="notice__icon">' + icon('notice') + '</div>' +
      '<div class="notice__content"><h3>' + esc((p.notice ? '' : 'From ' + ((p.author && p.author.name) || 'staff') + ' · ') + firstLine(p.text)) + '</h3>' +
      '<p>' + esc(p.text) + '</p>' +
      (p.attachments && p.attachments.length ? '<div style="margin-top:12px">' + attachmentsHTML(p.attachments, false) + '</div>' : '') +
      '<div class="notice__meta">Posted by ' + esc((p.author && p.author.name) || 'Staff') + ' · ' + ago(p.createdAt) + '</div></div></article>'
    ).join('') + '</div>' : emptyState('No notices yet', 'Official announcements will appear here.');
    return '<div class="page"><div class="page-head"><div><h1>Notices</h1>' +
      '<p>Official announcements and updates from the school.</p></div>' +
      '<span class="pill">' + notices.length + ' published</span></div>' + list + '</div>';
  }
  function firstLine(text) { const s = String(text || '').split('\n')[0]; return s.length > 70 ? s.slice(0, 70) + '…' : s; }


  /* ------------------------------------------------------------------
     9b. Page: Notes (upload + shared study materials)
     ------------------------------------------------------------------ */
  function renderNotes() {
    const me = state.user || {};
    const notes = state.posts.filter(p => p.kind === 'note').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const chips = state.noteAttachments.map((a, i) =>
      '<span class="attachment-chip">' + (a.resourceType === 'image' ? '<img src="' + esc(a.url) + '" alt="" />' : icon('file')) +
      '<span class="attachment-chip__name">' + esc(a.name) + '</span>' +
      '<button data-action="note-remove" data-index="' + i + '" aria-label="Remove attachment">' + icon('close') + '</button></span>'
    ).join('');
    const composer =
      '<div class="card composer" id="note-composer"><div class="composer__top">' + avatarImg(me) +
        '<div style="flex:1;display:flex;flex-direction:column;gap:8px">' +
        '<input id="note-title" class="input" placeholder="Note title…" aria-label="Note title" />' +
        '<textarea id="note-caption" class="composer__input" placeholder="Write your note…" aria-label="Note caption"></textarea>' +
        '</div></div>' +
        '<div id="note-attachments" class="attachment-strip">' + chips + '</div>' +
        '<div class="composer__foot"><div class="composer__tools">' +
          '<button class="tool-btn tool-btn--icon" data-action="note-attach" aria-label="Attach a file" title="Attach a file">' + icon('clip') + '</button>' +
          '<button class="tool-btn tool-btn--icon" data-action="note-image" aria-label="Attach a photo" title="Attach a photo">' + icon('image') + '</button>' +
        '</div><button class="btn btn--primary btn--sm" data-action="note-publish">' + icon('send') + '</button></div></div>';
    const list = notes.length ? '<div class="notes-grid">' + notes.map(n =>
      '<article class="card note-card" data-post="' + esc(n.id) + '">' +
        '<div class="note-card__head"><strong>' + esc(n.title || firstLine(n.text) || 'Untitled note') + '</strong>' +
          (n.pending ? '<span class="pill">Syncing…</span>' : '') + '</div>' +
        (n.text ? '<p class="note-card__text">' + esc(n.text) + '</p>' : '') +
        (n.attachments && n.attachments.length ? '<div class="note-card__files">' + n.attachments.map(attachmentHTML).join('') + '</div>' : '') +
        '<div class="note-card__meta">' + esc((n.author && n.author.name) || 'Member') + ' · ' + ago(n.createdAt) + '</div>' +
        '<div class="note-card__actions">' +
          '<button class="icon-btn' + ((n.likes || []).includes(me.id) ? ' is-liked' : '') + '" data-action="post-like" data-id="' + esc(n.id) + '" aria-label="Like" title="Like">' + icon('heart') + '<span>' + (n.likeCount || (n.likes || []).length || 0) + '</span></button>' +
          '<button class="icon-btn" data-action="note-download" data-url="' + esc((n.attachments && n.attachments[0] && n.attachments[0].url) || '') + '" aria-label="Download" title="Download"' + ((n.attachments && n.attachments[0]) ? '' : ' hidden') + '>' + icon('download') + '</button>' +
        '</div></article>').join('') + '</div>'
      : emptyState('No notes yet', 'Upload a note, photo or file to share with everyone.');
    return '<div class="page"><div class="page-head"><div><h1>Notes</h1>' +
      '<p>Study materials, photos and files shared with the whole school.</p></div>' +
      '<span class="pill">' + notes.length + ' shared</span></div>' + composer + list + '</div>';
  }

  async function publishNote() {
    const titleEl = $('#note-title');
    const capEl = $('#note-caption');
    const title = titleEl ? titleEl.value.trim() : '';
    const text = capEl ? capEl.value.trim() : '';
    const attachments = state.noteAttachments.slice();
    if (!title && !text && !attachments.length) { toast('Write something or attach a file first.', 'error'); return; }
    const note = {
      id: uid('n'), author: state.user, kind: 'note', title: title, text: text,
      attachments: attachments.map(a => Object.assign({}, a, { file: undefined })), likes: [], likeCount: 0,
      replies: [], forwards: 0, createdAt: new Date().toISOString(), notice: false, pending: true
    };
    state.posts.unshift(note);
    state.noteAttachments = [];
    if (titleEl) titleEl.value = '';
    if (capEl) capEl.value = '';
    persistDemo();
    rerender();
    toast('Note shared.', 'success');
    enqueue({ op: 'note', kind: 'note', title: title, text: text, attachments: attachments.map(a => Object.assign({}, a)) });
  }

  /* ------------------------------------------------------------------
     10. Page: Messages
     ------------------------------------------------------------------ */
  /* WhatsApp-style messenger -------------------------------------------- */
  function renderMessages() {
    const me = state.user || {};
    const others = state.users.filter(u => u.id !== me.id);
    if (!state.activeConv || !others.some(u => u.id === state.activeConv)) {
      state.activeConv = others.length ? others[0].id : null;
    }
    const conversations = others.slice().sort((a, b) => {
      const ta = findThread(a.id).messages, tb = findThread(b.id).messages;
      return (tb.length ? new Date(tb[tb.length - 1].createdAt).getTime() : 0) -
             (ta.length ? new Date(ta[ta.length - 1].createdAt).getTime() : 0);
    });
    const active = state.activeConv ? findUser(state.activeConv) : null;
    const thread = active ? findThread(active.id) : null;
    const chips = state.messageAttachments.map((a, i) =>
      '<span class="attachment-chip">' + (a.resourceType === 'image' ? '<img src="' + esc(a.url) + '" alt="" />' : icon('file')) +
      '<span class="attachment-chip__name">' + esc(a.name) + '</span>' +
      '<button data-action="message-remove" data-index="' + i + '" aria-label="Remove attachment">' + icon('close') + '</button></span>'
    ).join('');

    let threadHTML;
    if (!active) {
      threadHTML = '<div class="card thread">' + emptyState('No conversations yet', 'Other members will appear here.') + '</div>';
    } else {
      const msgs = thread.messages.map(m => messageBubble(m, me, others)).join('');
      threadHTML = '<div class="card thread">' +
        '<div class="thread__head">' +
          '<button class="icon-btn thread__back" data-action="conv-back" aria-label="Back to conversations">' + icon('back') + '</button>' +
          avatarImg(active) + '<div><strong>' + esc(active.name) + '</strong>' +
          '<small>' + esc(roleLabel(active.role)) + (active.online ? ' · online' : '') + '</small></div>' +
          '<div style="flex:1"></div></div>' +
        '<div class="thread__body" id="thread-body">' + (msgs || '<div class="empty">No messages yet — say hello.</div>') + '</div>' +
        '<div class="thread__foot"><div class="thread__attach" id="message-attachments">' + chips + '</div>' +
        '<div class="thread__compose">' +
          '<button class="icon-btn" data-action="message-attach" aria-label="Attach a file or photo" title="Attach a file or photo">' + icon('clip') + '</button>' +
          '<button class="icon-btn" data-action="message-image" aria-label="Attach a photo" title="Attach a photo">' + icon('image') + '</button>' +
          '<input class="input" id="message-input" placeholder="Message ' + esc(String(active.name).split(' ')[0]) + '…" aria-label="Your message" autocomplete="off" />' +
          '<button class="btn btn--primary btn--icon" data-action="message-send" aria-label="Send message">' + icon('send') + '</button>' +
        '</div></div></div>';
    }

    return '<div class="page page--messages"><div class="page-head"><div><h1>Messages</h1>' +
      '<p>Real-time chat with everyone at school.</p></div>' +
      '<span class="pill">' + conversations.length + ' conversations</span></div>' +
      '<div class="msg-layout' + (state.threadOpen ? ' is-thread-open' : '') + '">' +
        '<div class="card conv-list">' + conversations.map(u => {
          const t = findThread(u.id).messages;
          const last = t[t.length - 1];
          return '<button class="conv' + (state.activeConv === u.id ? ' is-active' : '') + '" data-action="conv-select" data-id="' + esc(u.id) + '">' +
            '<span class="avatar-wrap">' + avatarImg(u, 'avatar--sm') + (u.online ? '<span class="online-dot"></span>' : '') + '</span>' +
            '<span class="conv__body"><strong>' + esc(u.name) + '</strong><small>' + esc(last ? (last.author && last.author.id === me.id ? 'You: ' : '') + firstLine(last.text) : 'No messages yet') + '</small></span>' +
            '<span class="conv__time">' + (last ? ago(last.createdAt) : '') + '</span></button>';
        }).join('') + '</div>' + threadHTML +
      '</div></div>';
  }

  /* Single chat bubble — icon-only actions, inside-bubble timestamp */
  function messageBubble(m, me, others) {
    const mine = (m.author && m.author.id) === me.id;
    const liked = (m.likes || []).includes(me.id);
    const fkey = 'forward:m:' + m.id;
    const rkey = 'reply:m:' + m.id;
    const likeCount = m.likeCount || (m.likes || []).length || 0;
    const replies = (m.replies || []).map(r =>
      '<div class="msg__reply"><strong>' + esc((r.author && r.author.name) || 'Member') + '</strong> ' + esc(firstLine(r.text)) + '</div>').join('');
    return '<div class="msg' + (mine ? ' is-mine' : '') + '" data-msg="' + esc(m.id) + '">' +
      (!mine ? avatarImg(m.author, 'avatar--sm') : '') +
      '<div class="msg__bubble">' +
        (m.replyTo ? '<div class="msg__quote"><strong>' + esc((m.replyTo.author && m.replyTo.author.name) || 'Member') + '</strong>' + esc(firstLine(m.replyTo.text)) + '</div>' : '') +
        (m.forwarded ? '<div class="msg__forwarded">' + icon('forward') + ' Forwarded</div>' : '') +
        (m.attachments || []).map(attachmentHTML).join('') +
        (m.text ? '<p>' + esc(m.text) + '</p>' : '') +
        (replies ? '<div class="msg__replies">' + replies + '</div>' : '') +
        '<div class="msg__meta"><span class="msg__time">' + clock(m.createdAt) + '</span>' + (mine ? '<span class="msg__ticks">' + icon('checks') + '</span>' : '') + '</div>' +
      '</div>' +
      '<div class="msg__actions">' +
        '<button class="icon-btn" data-action="message-like" data-id="' + esc(m.id) + '" aria-label="Like" title="Like" class="' + (liked ? 'is-liked' : '') + '">' + icon('heart') + (likeCount ? '<span class="badge-num">' + likeCount + '</span>' : '') + '</button>' +
        '<button class="icon-btn" data-action="message-reply-toggle" data-id="' + esc(m.id) + '" aria-label="Reply" title="Reply">' + icon('reply') + '</button>' +
        '<button class="icon-btn" data-action="message-forward-toggle" data-id="' + esc(m.id) + '" aria-label="Forward" title="Forward">' + icon('forward') + '</button>' +
      '</div>' +
      (state.openPanel === rkey ? '<div class="inline-panel"><div class="inline-panel__row">' +
        '<input class="input" id="mreply-' + esc(m.id) + '" placeholder="Write a reply…" />' +
        '<button class="btn btn--primary btn--sm btn--icon" data-action="message-reply-send" data-id="' + esc(m.id) + '" aria-label="Send reply">' + icon('send') + '</button></div></div>' : '') +
      (state.openPanel === fkey ? '<div class="inline-panel"><div class="inline-panel__row">' +
        '<select class="input" id="mforward-' + esc(m.id) + '">' + others.map(u =>
          '<option value="' + esc(u.id) + '">' + esc(u.name) + '</option>').join('') + '</select>' +
        '<button class="btn btn--primary btn--sm btn--icon" data-action="message-forward-send" data-id="' + esc(m.id) + '" aria-label="Forward">' + icon('send') + '</button></div></div>' : '') +
      '</div>';
  }

  /* Every action: apply instantly + queue to server (offline-safe) */
  function sendMessage() {
    if (!state.activeConv) return;
    const input = $('#message-input');
    const text = input ? input.value.trim() : '';
    const attachments = state.messageAttachments.slice();
    if (!text && !attachments.length) { toast('Type a message first.', 'error'); return; }
    if (input) input.value = '';
    const t = findThread(state.activeConv);
    const tempId = uid('m');
    const message = {
      id: tempId, author: state.user, to: state.activeConv, text: text,
      attachments: attachments.map(a => Object.assign({}, a, { file: undefined })), likes: [], likeCount: 0, forwards: 0,
      createdAt: new Date().toISOString(), pending: true
    };
    t.messages.push(message);
    state.messageAttachments = [];
    persistDemo();
    rerender();
    scrollThreadToBottom();
    enqueue({ op: 'message', to: state.activeConv, text: text, attachments: attachments.map(a => Object.assign({}, a)) });
  }

  function toggleMessageLike(id) {
    let found = null;
    state.threads.forEach(t => t.messages.forEach(m => { if (m.id === id) found = m; }));
    if (!found) return;
    found.likes = found.likes || [];
    const i = found.likes.indexOf(state.user.id);
    if (i >= 0) found.likes.splice(i, 1); else found.likes.push(state.user.id);
    found.likeCount = found.likes.length;
    persistDemo();
    rerender();
    scrollThreadToBottom();
    enqueue({ op: 'msg-like', target: id });
  }

  function sendMessageReply(id) {
    const input = $('#mreply-' + CSS.escape(id));
    const text = input ? input.value.trim() : '';
    if (!text) return;
    let source = null, thread = null;
    state.threads.forEach(t => t.messages.forEach(m => { if (m.id === id) { source = m; thread = t; } }));
    if (!source || !thread) return;
    const targetId = id;
    source.replies = source.replies || [];
    source.replies.push({ id: uid('r'), author: state.user, text: text, createdAt: new Date().toISOString() });
    state.openPanel = null;
    persistDemo();
    rerender();
    scrollThreadToBottom();
    enqueue({ op: 'msg-reply', target: targetId, text: text });
  }

  function sendMessageForward(id) {
    const to = ($('#mforward-' + CSS.escape(id)) || {}).value;
    if (!to) return;
    let source = null;
    state.threads.forEach(t => t.messages.forEach(m => { if (m.id === id) source = m; }));
    if (!source) return;
    // optimistic local copy in the destination thread
    findThread(to).messages.push({
      id: uid('m'), author: state.user, to: to, text: source.text,
      attachments: (source.attachments || []).slice(), likes: [], likeCount: 0, forwards: 0,
      createdAt: new Date().toISOString(), forwarded: true, pending: true
    });
    source.forwards = (source.forwards || 0) + 1;
    state.activeConv = to;
    state.threadOpen = true;
    state.openPanel = null;
    persistDemo();
    rerender();
    scrollThreadToBottom();
    toast('Forwarded to ' + findUser(to).name + '.', 'success');
    enqueue({ op: 'msg-forward', target: id, toUserId: to });
  }

  function scrollThreadToBottom() {
    const body = $('#thread-body');
    if (body) body.scrollTop = body.scrollHeight;
  }

  /* ------------------------------------------------------------------
     11. Page: People
     ------------------------------------------------------------------ */
  function renderPeople() {
    const q = (state.peopleQuery || '').toLowerCase();
    const list = state.users.filter(u =>
      !q || [u.name, u.email, u.role].some(v => String(v || '').toLowerCase().includes(q)));
    const admin = isAdmin(state.user);
    return '<div class="page"><div class="page-head"><div><h1>People</h1>' +
      '<p>' + (admin ? 'All students and their roles.' : 'Student directory.') + '</p></div>' +
      '<div class="page-head__actions"><div class="search-bar">' + icon('search') +
      '<input id="people-search" class="input" type="search" placeholder="Search people…" value="' + esc(state.peopleQuery) + '" aria-label="Search people" />' +
      '</div><span class="pill">' + list.length + ' shown</span></div></div>' +
      (admin ? '<div class="card" style="padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;gap:10px">' +
        icon('shield') + '<span class="tiny muted">Administrator view — showing all <strong>' + state.users.length + '</strong> registered accounts.</span></div>' : '') +
      (list.length ? '<div class="people-grid" id="people-grid">' + list.map(u =>
        '<article class="card person" data-search="' + esc([u.name, u.email, u.role].join(' ').toLowerCase()) + '">' +
        '<span class="avatar-wrap">' + avatarImg(u) + (u.online ? '<span class="online-dot"></span>' : '<span class="online-dot online-dot--off"></span>') + '</span>' +
        '<div class="person__info"><strong>' + esc(u.name) + '</strong><small>' + esc(u.email) + '</small>' +
        '<div class="person__row"><span class="pill">' + esc(roleLabel(u.role)) + '</span>' +
        (u.online ? '<span class="pill pill--online">● Online</span>' : '') + '</div></div></article>'
      ).join('') + '</div>' : emptyState('No matches', 'Try a different search term.')) + '</div>';
  }

  /* ------------------------------------------------------------------
     12. Page: Profile / Settings / Admin
     ------------------------------------------------------------------ */
  function renderProfile() {
    const u = state.user || {};
    return '<div class="page"><div class="page-head"><div><h1>Profile</h1><p>Manage how you appear to the community.</p></div></div>' +
      '<div class="card" style="max-width:720px"><div class="card__body">' +
      '<div class="profile-hero">' + avatarImg(u, 'avatar--lg') + '<div class="profile-hero__text">' +
      '<h2>' + esc(u.name) + '</h2><p>' + esc(u.email) + ' · <span class="pill">' + esc(roleLabel(u.role)) + '</span></p></div></div>' +
      '<form id="profile-form" class="form-grid">' +
      '<div class="field"><label for="pf-name">Full name</label><input id="pf-name" value="' + esc(u.name) + '" /></div>' +
      '<div class="field"><label for="pf-email">Email</label><input id="pf-email" type="email" value="' + esc(u.email) + '" /></div>' +
      '<div class="field full"><label for="pf-bio">Short bio</label><textarea id="pf-bio" placeholder="A little about you…">' + esc(u.bio || '') + '</textarea></div>' +
      '<div class="full" style="display:flex;gap:8px"><button class="btn btn--primary" type="submit">Save changes</button>' +
      '<button class="btn btn--ghost" type="button" data-action="navigate" data-route="#/settings">Preferences</button></div>' +
      '</form></div></div></div>';
  }

  function renderSettings() {
    const a = state.aiSettings;
    return '<div class="page"><div class="page-head"><div><h1>Settings</h1><p>Appearance, assistant behaviour and workspace data.</p></div></div>' +
      '<div class="settings-grid">' +
      '<div class="card"><div class="card__head"><h3>Appearance</h3></div><div class="card__body">' +
        '<div class="setting-row"><div class="setting-row__text"><strong>Theme</strong><small>Choose the look of your workspace.</small></div>' +
        '<div class="segmented"><button data-action="set-theme" data-theme="dark" class="' + (state.theme === 'dark' ? 'is-active' : '') + '">Dark</button>' +
        '<button data-action="set-theme" data-theme="light" class="' + (state.theme === 'light' ? 'is-active' : '') + '">Light</button></div></div>' +
        '<div class="setting-row"><div class="setting-row__text"><strong>Quick theme toggle</strong><small>Use the icon in the top bar anytime.</small></div>' +
        '<button class="btn btn--ghost btn--sm" data-action="toggle-theme">Switch now</button></div>' +
      '</div></div>' +

      '<div class="card"><div class="card__head"><h3>Leno Assist</h3></div><div class="card__body">' +
        '<div class="setting-row"><div class="setting-row__text"><strong>Response tone</strong><small>How the assistant phrases replies.</small></div>' +
        '<select class="input" id="ai-tone" style="max-width:150px">' +
        ['concise', 'friendly', 'formal'].map(t => '<option value="' + t + '"' + (a.tone === t ? ' selected' : '') + '>' + t + '</option>').join('') +
        '</select></div>' +
        '<div class="setting-row"><div class="setting-row__text"><strong>Auto-navigation</strong><small>Follow suggested page routes automatically.</small></div>' +
        '<label class="switch"><input type="checkbox" id="ai-autonav"' + (a.autoNav ? ' checked' : '') + ' /><span class="switch__track"></span></label></div>' +
        '<div class="setting-row"><div class="setting-row__text"><strong>Suggestion chips</strong><small>Show quick prompts in the assistant panel.</small></div>' +
        '<label class="switch"><input type="checkbox" id="ai-suggestions"' + (a.suggestions ? ' checked' : '') + ' /><span class="switch__track"></span></label></div>' +
        '<div style="padding-top:16px"><button class="btn btn--primary" data-action="ai-save-settings">Save AI settings</button></div>' +
      '</div></div>' +

      '<div class="card"><div class="card__head"><h3>Workspace data</h3></div><div class="card__body">' +
        '<div class="setting-row"><div class="setting-row__text"><strong>Session</strong><small>' + esc(state.user && state.user.email) + '</small></div>' +
        '<button class="btn btn--danger btn--sm" data-action="logout">Sign out</button></div>' +
      '</div></div>' +

      '<div class="card"><div class="card__head"><h3>Connection</h3></div><div class="card__body">' +
        '<div class="setting-row"><div class="setting-row__text"><strong>Backend</strong><small>' +
        esc(apiBase() || 'Not configured — demo mode') + '</small></div>' +
        '<span class="pill">' + (useApi() ? 'Connected' : 'Demo') + '</span></div>' +
        '<div class="setting-row"><div class="setting-row__text"><strong>Google sign-in</strong><small>' +
        (CONFIG.GOOGLE_CLIENT_ID ? 'Configured' : 'Not configured') + '</small></div>' +
        '<span class="pill">' + (CONFIG.GOOGLE_CLIENT_ID ? 'Enabled' : 'Disabled') + '</span></div>' +
      '</div></div></div></div>';
  }

  function renderAdmin() {
    if (!isAdmin(state.user)) return renderPeople();
    const online = state.users.filter(u => u.online).length;
    return '<div class="page"><div class="page-head"><div><h1>Administration</h1>' +
      '<p>Workspace oversight for Carmichael Collegiate.</p></div><span class="pill pill--admin">' + icon('shield') + ' Admin</span></div>' +
      '<div class="stats">' +
      '<div class="card stat"><div class="stat__top"><div class="stat__icon">' + icon('users') + '</div></div><div class="stat__num">' + state.users.length + '</div><div class="stat__label">Accounts</div></div>' +
      '<div class="card stat"><div class="stat__top"><div class="stat__icon">' + icon('check') + '</div></div><div class="stat__num">' + online + '</div><div class="stat__label">Online now</div></div>' +
      '<div class="card stat"><div class="stat__top"><div class="stat__icon">' + icon('notice') + '</div></div><div class="stat__num">' + state.posts.filter(p => p.notice).length + '</div><div class="stat__label">Official notices</div></div>' +
      '<div class="card stat"><div class="stat__top"><div class="stat__icon">' + icon('message') + '</div></div><div class="stat__num">' + state.threads.reduce((n, t) => n + t.messages.length, 0) + '</div><div class="stat__label">Messages</div></div>' +
      '</div><div class="card"><div class="card__head"><h3>All accounts</h3><span class="tiny muted">Administrator view</span></div>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Member</th><th>Email</th><th>Role</th><th>Status</th></tr></thead><tbody>' +
      state.users.map(u => '<tr><td><div class="person-cell">' + avatarImg(u, 'avatar--sm') + '<strong>' + esc(u.name) + '</strong></div></td>' +
        '<td class="muted">' + esc(u.email) + '</td><td><span class="pill">' + esc(roleLabel(u.role)) + '</span></td>' +
        '<td><span class="pill ' + (u.online ? 'pill--online' : '') + '">' + (u.online ? '● Online' : '○ Away') + '</span></td></tr>').join('') +
      '</tbody></table></div></div></div>';
  }

  /* ------------------------------------------------------------------
     13. Router & chrome
     ------------------------------------------------------------------ */
  const ROUTES = {
    '#/dashboard': { title: 'Dashboard', root: 'Workspace', render: renderDashboard },
    '#/notices':   { title: 'Notices',   root: 'Workspace', render: renderNotices },
    '#/messages':  { title: 'Messages',  root: 'Workspace', render: renderMessages },
    '#/people':    { title: 'People',    root: 'Workspace', render: renderPeople },
    '#/notes':     { title: 'Notes',     root: 'Workspace', render: renderNotes },
    '#/profile':   { title: 'Profile',   root: 'Personal',  render: renderProfile },
    '#/settings':  { title: 'Settings',  root: 'Personal',  render: renderSettings },
    '#/admin':     { title: 'Admin',     root: 'Administration', render: renderAdmin }
  };

  function updateChrome() {
    const me = state.user || {};
    const route = ROUTES[state.route] || ROUTES['#/dashboard'];
    $('#crumb-root').textContent = route.root;
    $('#crumb-current').textContent = route.title;
    const avatar = $('#topbar-avatar');
    avatar.innerHTML = avatarImg(me);
    $('#sidebar-user').innerHTML = avatarImg(me, 'avatar--sm') + '<div><strong>' + esc(me.name || 'Member') + '</strong></div>';
    $('#user-menu-head').innerHTML = '<strong>' + esc(me.name || 'Member') + '</strong><small>' + esc(me.email || '') + '</small>';
    $('#nav-notice-count').textContent = String(state.posts.filter(p => p.notice || (p.author && p.author.role === 'admin')).length);
    $('#nav-msg-dot').hidden = state.threads.every(t => t.messages.length === 0);
    const admin = isAdmin(me);
    $('#admin-nav-label').hidden = !admin;
    const adminLink = $('[data-route="#/admin"]');
    if (adminLink) adminLink.hidden = !admin;
    {
      const offline = state.offline || !navigator.onLine;
      const pending = sync.queue.length;
      $('#status-text').textContent = !apiBase()
        ? 'Server not configured'
        : offline
          ? ('Offline · ' + (pending ? pending + ' to sync' : 'will sync'))
          : (pending ? pending + ' syncing…' : 'Connected · live');
    }
  }

  function updateNav() {
    $$('.nav__item').forEach(a => a.classList.toggle('is-active', a.dataset.route === state.route));
  }

  /* Preserve every field's value + focus across re-renders (never lose typing) */
  function captureInputs(root) {
    const snap = { activeId: '', values: {} };
    const active = document.activeElement;
    if (active && active.id && /INPUT|TEXTAREA|SELECT/.test(active.tagName)) snap.activeId = active.id;
    (root || document).querySelectorAll('input[id],textarea[id],select[id]').forEach(el => {
      if (el.type === 'file' || el.type === 'checkbox' || el.type === 'radio') {
        snap.values[el.id] = el.checked;
      } else if (el.tagName === 'SELECT') {
        snap.values[el.id] = el.value;
      } else {
        snap.values[el.id] = el.value;
      }
    });
    return snap;
  }
  function restoreInputs(root, snap) {
    if (!snap) return;
    Object.keys(snap.values).forEach(id => {
      const el = (root || document).querySelector('#' + CSS.escape(id));
      if (!el || el.type === 'file') return;
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = snap.values[id];
      else el.value = snap.values[id];
    });
    if (snap.activeId) {
      const el = document.getElementById(snap.activeId);
      if (el && typeof el.focus === 'function') el.focus();
    }
  }

  function rerender() {
    if (!state.user) return;
    const scroll = window.scrollY;
    const outlet = $('#outlet');
    const threadScroll = ($('#thread-body') || {}).scrollTop || 0;
    const snap = captureInputs(outlet);
    const route = ROUTES[state.route] || ROUTES['#/dashboard'];
    outlet.innerHTML = route.render();
    restoreInputs(outlet, snap);
    updateNav();
    updateChrome();
    window.scrollTo(0, scroll);
    const body = $('#thread-body');
    if (body) body.scrollTop = threadScroll || body.scrollHeight;
    else scrollThreadToBottom();
    applyPendingAI();
  }
  function safeRerender() { rerender(); }

  function handleRoute() {
    if (!state.user) {
      if (location.hash !== '#/login') location.hash = '#/login';
      return;
    }
    let hash = (location.hash || '#/dashboard').split('?')[0];
    if (hash === '#/admin' && !isAdmin(state.user)) { location.hash = '#/people'; return; }
    if (!ROUTES[hash]) hash = '#/dashboard';
    state.route = hash;
    state.openPanel = null;
    state.openMenu = null;
    closeSidebar();
    closeUserMenu();
    const outlet = $('#outlet');
    outlet.innerHTML = ROUTES[hash].render();
    updateNav();
    updateChrome();
    window.scrollTo(0, 0);
    scrollThreadToBottom();
    applyPendingAI();
  }

  function enterApp() {
    $('#auth-screen').classList.add('is-hidden');
    $('#app-shell').classList.remove('is-hidden');
    $('#ai-fab').classList.remove('is-hidden');
    if (!location.hash || location.hash === '#/login') location.hash = '#/dashboard';
    else handleRoute();
    renderAIBody();
    updateChrome();
  }

  function openSidebar() { $('#sidebar').classList.add('is-open'); $('#scrim').classList.add('is-on'); }
  function closeSidebar() { $('#sidebar').classList.remove('is-open'); $('#scrim').classList.remove('is-on'); }
  function closeUserMenu() { $('#user-menu').hidden = true; const b = $('#topbar-avatar'); if (b) b.setAttribute('aria-expanded', 'false'); }


  /* ------------------------------------------------------------------
     Pull-to-refresh prevention + sync triggers (up/down swipe must not reload)
  ------------------------------------------------------------------ */
  function setupSyncListeners() {
    window.addEventListener('online', () => { state.offline = false; flushQueue(); updateChrome(); });
    window.addEventListener('offline', () => { state.offline = true; updateChrome(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { flushQueue(); syncFromAPI(true); } });

    let touchY = null;
    let scroller = null;
    const findScroller = (el) => {
      while (el && el !== document.body && el !== document.documentElement) {
        const st = getComputedStyle(el);
        if (/(auto|scroll)/.test(st.overflowY) && el.scrollHeight > el.clientHeight + 1) return el;
        el = el.parentElement;
      }
      return null;
    };
    document.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) { touchY = null; return; }
      touchY = e.touches[0].clientY;
      scroller = findScroller(e.target);
    }, { passive: true });
    document.addEventListener('touchmove', (e) => {
      if (touchY == null || e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      const dy = y - touchY;
      if (dy > 0) {
        // pulling down — block browser pull-to-refresh unless something can still scroll up
        const docTop = (document.scrollingElement || document.documentElement).scrollTop;
        const canScrollUp = scroller ? scroller.scrollTop > 0 : docTop > 0;
        if (!canScrollUp && e.cancelable) e.preventDefault();
      }
    }, { passive: false });
    document.addEventListener('touchend', () => { touchY = null; scroller = null; }, { passive: true });
  }

  /* ------------------------------------------------------------------
     14. Attachments & drag & drop
     ------------------------------------------------------------------ */
  let fileInput = null;
  function pickFiles(context) {
    if (!fileInput) {
      fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.multiple = true;
      fileInput.style.display = 'none';
      document.body.appendChild(fileInput);
    }
    fileInput.onchange = () => { if (fileInput.files) handleFiles(fileInput.files, context); fileInput.value = ''; };
    if (context === 'messageImage') fileInput.accept = 'image/*';
    else if (context === 'noteImage') fileInput.accept = 'image/*';
    else if (context === 'note') fileInput.accept = 'image/*,.pdf,.doc,.docx,.txt,.md,.csv';
    else fileInput.accept = 'image/*,.pdf,.doc,.docx,.txt';
    fileInput.click();
  }
  function handleFiles(files, context) {
    Array.from(files).slice(0, 6).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const attachment = {
          url: String(reader.result), publicId: 'local/' + Date.now(),
          resourceType: file.type.startsWith('image/') ? 'image' : 'raw',
          format: (file.name.split('.').pop() || 'bin').toLowerCase(),
          name: file.name, bytes: file.size, file: file
        };
        if (context === 'message' || context === 'messageImage') state.messageAttachments.push(attachment);
        else if (context === 'note' || context === 'noteImage') state.noteAttachments.push(attachment);
        else state.composerAttachments.push(attachment);
        refreshAttachmentStrips();
      };
      reader.readAsDataURL(file);
    });
  }
  function refreshAttachmentStrips() {
    const strip = $('#composer-attachments');
    if (strip) strip.innerHTML = state.composerAttachments.map((a, i) =>
      '<span class="attachment-chip">' + (a.resourceType === 'image' ? '<img src="' + esc(a.url) + '" alt="" />' : icon('file')) +
      '<span class="attachment-chip__name">' + esc(a.name) + '</span>' +
      '<button data-action="composer-remove" data-index="' + i + '" aria-label="Remove attachment">' + icon('close') + '</button></span>').join('');
    const mstrip = $('#message-attachments');
    if (mstrip) mstrip.innerHTML = state.messageAttachments.map((a, i) =>
      '<span class="attachment-chip">' + (a.resourceType === 'image' ? '<img src="' + esc(a.url) + '" alt="" />' : icon('file')) +
      '<span class="attachment-chip__name">' + esc(a.name) + '</span>' +
      '<button data-action="message-remove" data-index="' + i + '" aria-label="Remove attachment">' + icon('close') + '</button></span>').join('');
    const nstrip = $('#note-attachments');
    if (nstrip) nstrip.innerHTML = state.noteAttachments.map((a, i) =>
      '<span class="attachment-chip">' + (a.resourceType === 'image' ? '<img src="' + esc(a.url) + '" alt="" />' : icon('file')) +
      '<span class="attachment-chip__name">' + esc(a.name) + '</span>' +
      '<button data-action="note-remove" data-index="' + i + '" aria-label="Remove attachment">' + icon('close') + '</button></span>').join('');
  }
  function setupDragAndDrop() {
    const target = (el) => el && el.closest ? el.closest('.composer__input, .thread__compose .input, #note-caption') : null;
    document.addEventListener('dragover', (e) => {
      const t = target(e.target);
      if (t) { e.preventDefault(); t.classList.add('is-over'); }
    });
    document.addEventListener('dragleave', (e) => {
      const t = target(e.target);
      if (t) t.classList.remove('is-over');
    });
    document.addEventListener('drop', (e) => {
      const t = target(e.target);
      if (!t || !e.dataTransfer || !e.dataTransfer.files.length) return;
      e.preventDefault();
      t.classList.remove('is-over');
      handleFiles(e.dataTransfer.files, t.classList.contains('composer__input') ? 'composer' : (t.id === 'note-caption' ? 'note' : 'message'));
    });
  }

  function viewImage(url) {
    let box = $('#lightbox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'lightbox';
      box.className = 'lightbox';
      box.innerHTML = '<button class="lightbox__close" aria-label="Close image">' + icon('close') + '</button><img alt="Attachment preview" />';
      document.body.appendChild(box);
      box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.lightbox__close')) box.classList.remove('is-on'); });
    }
    $('img', box).src = url;
    box.classList.add('is-on');
  }

  /* ------------------------------------------------------------------
     15. Gemini assistant
     ------------------------------------------------------------------ */
  const AI_SUGGESTIONS = [
    'Show my dashboard', 'Who messaged me?', 'Show latest notices',
    'Open the people directory', 'Update my info', 'How do I publish a post?'
  ];

  function renderAIBody() {
    const body = $('#ai-body');
    if (!body) return;
    if (!state.aiHistory.length) {
      body.innerHTML = '<div class="ai-msg ai-msg--bot">Hi! I’m Leno Assist, your CCSCR in-app assistant. I can explain app features and take you to the right page — just ask.</div>';
    } else {
      body.innerHTML = state.aiHistory.map(h =>
        '<div class="ai-msg ai-msg--' + (h.role === 'user' ? 'user' : 'bot') + '">' + esc(h.text) +
        (h.route && h.role === 'bot' ? '<br/><span class="ai-msg__route" data-action="ai-route" data-route="' + esc(h.route) + '">Go to ' + esc(routeName(h.route)) + ' →</span>' : '') +
        '</div>').join('');
    }
    body.scrollTop = body.scrollHeight;
    const suggest = $('#ai-suggest');
    suggest.innerHTML = state.aiSettings.suggestions ? AI_SUGGESTIONS.map(q =>
      '<button data-action="ai-suggest" data-q="' + esc(q) + '">' + esc(q) + '</button>').join('') : '';
  }
  function routeName(route) {
    return (ROUTES[route] || { title: 'page' }).title;
  }
  function toggleAI(force) {
    state.aiOpen = typeof force === 'boolean' ? force : !state.aiOpen;
    $('#ai-panel').classList.toggle('is-hidden', !state.aiOpen);
    $('#ai-fab').setAttribute('aria-expanded', String(state.aiOpen));
    if (state.aiOpen) { renderAIBody(); setTimeout(() => { const i = $('#ai-input'); if (i) i.focus(); }, 60); }
  }

  /* Test mode removed: Leno Assist always calls the live backend. */
  async function askAI(raw) {
    const text = String(raw || '').trim();
    if (!text) return;
    state.aiHistory.push({ role: 'user', text: text });
    renderAIBody();
    const typing = document.createElement('div');
    typing.className = 'ai-msg ai-msg--bot ai-typing';
    typing.innerHTML = '<i></i><i></i><i></i>';
    $('#ai-body').appendChild(typing);
    $('#ai-body').scrollTop = $('#ai-body').scrollHeight;

    let result;
    try {
      const history = state.aiHistory.slice(-8, -1).map(h => ({ role: h.role === 'user' ? 'user' : 'assistant', content: h.text }));
      result = await api('POST', '/api/ai/chat', { message: text, history: history, context: aiContext() });
    } catch (_) {
      result = { reply: 'Leno Assist is offline right now. Please try again in a moment.' };
    }
    typing.remove();
    let reply = (result && result.reply) || 'I am here to help.';
    if (state.aiSettings.tone === 'formal') reply = reply.replace(/I’m/g, 'I am').replace(/I'm/g, 'I am');
    if (state.aiSettings.tone === 'friendly') reply = reply.replace(/\.$/, ' 😊');
    const route = result && result.route && ROUTES[result.route] ? result.route : null;
    const action = result && result.action ? result.action : null;
    state.aiHistory.push({ role: 'bot', text: reply, route: route });
    renderAIBody();
    if (route && state.aiSettings.autoNav && state.route !== route) {
      location.hash = route;
      toast('Leno Assist opened ' + routeName(route) + '.', 'success');
    }
    if (action && action.type === 'fill') { applyAIAction(action, route); applyPendingAI(); }
  }

  /* Build a compact snapshot of the current page for the assistant. */
  function aiContext() {
    const ctx = {
      route: state.route,
      page: routeName(state.route),
      user: { name: state.user && state.user.name, role: state.user && state.user.role, isAdmin: isAdmin(state.user) },
      online: navigator.onLine,
    };
    if (state.route === '#/messages') {
      const active = state.activeConv ? findUser(state.activeConv) : null;
      const t = active ? findThread(active.id) : null;
      ctx.page = 'messages';
      ctx.conversation = active ? { name: active.name } : null;
      ctx.composerOpen = !!$('#message-input');
      ctx.messageDraft = ($('#message-input') || {}).value || '';
      ctx.messages = (t ? t.messages : []).slice(-15).map(m => ({
        from: (m.author && m.author.name) || 'Member',
        mine: !!(m.author && state.user && m.author.id === state.user.id),
        text: String(m.text || '').slice(0, 300),
        at: m.createdAt,
      }));
    }
    if (state.route === '#/dashboard') {
      ctx.page = 'dashboard';
      ctx.composerOpen = !!$('#composer-input');
      ctx.composerDraft = ($('#composer-input') || {}).value || '';
      ctx.recentPosts = state.posts.slice(0, 8).map(p => ({ author: p.author && p.author.name, text: String(p.text || '').slice(0, 200), kind: p.kind || 'post' }));
    }
    if (state.route === '#/notices') {
      ctx.page = 'notices';
      ctx.notices = state.posts.filter(p => p.notice || (p.author && p.author.role === 'admin')).slice(0, 8).map(p => ({ text: String(p.text || '').slice(0, 200) }));
    }
    if (state.route === '#/notes') {
      ctx.page = 'notes';
      ctx.noteComposerOpen = !!$('#note-caption');
      ctx.noteTitleDraft = ($('#note-title') || {}).value || '';
      ctx.noteDraft = ($('#note-caption') || {}).value || '';
      ctx.notes = state.posts.filter(p => p.kind === 'note').slice(0, 10).map(n => ({ title: n.title, text: String(n.text || '').slice(0, 200) }));
    }
    ctx.noteCaptionOpen = !!$('#note-caption');
    return ctx;
  }

  const AI_TARGETS = {
    '#message-input': '#message-input',
    '#composer-input': '#composer-input',
    '#note-caption': '#note-caption',
    '#note-title': '#note-title',
  };

  /* Apply an assistant "fill" action into an input box, opening it if needed. */
  function applyAIAction(action, route) {
    const sel = AI_TARGETS[action.target] || action.target;
    let el = null;
    try { el = document.querySelector(sel); } catch (_) { el = null; }
    if (!el) { state.aiPending = action; return; }
    setFieldValue(el, action.text || '');
    try { el.focus(); } catch (_) {}
  }

  function applyPendingAI() {
    if (!state.aiPending) return;
    const pending = state.aiPending;
    state.aiPending = null;
    setTimeout(() => applyAIAction(pending, null), 60);
  }

  function setFieldValue(el, value) {
    const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ------------------------------------------------------------------
     16. Event delegation
     ------------------------------------------------------------------ */
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) {
      if (!$('#user-menu').hidden && !e.target.closest('.user-menu-wrap')) closeUserMenu();
      if (state.openMenu && !e.target.closest('.post__more-wrap')) { state.openMenu = null; rerender(); }
      return;
    }
    const action = el.dataset.action;
    const id = el.dataset.id;

    switch (action) {
      case 'auth-tab': setAuthMode(el.dataset.tab); break;
      case 'toggle-password': {
        const input = $('#auth-password');
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        el.textContent = show ? 'Hide' : 'Show';
        break;
      }
      case 'google-info': {
        const tip = $('#google-tooltip');
        tip.hidden = !tip.hidden;
        break;
      }
      case 'navigate': {
        e.preventDefault();
        location.hash = el.dataset.route;
        closeSidebar();
        closeUserMenu();
        break;
      }
      case 'open-sidebar': openSidebar(); break;
      case 'close-sidebar': closeSidebar(); break;
      case 'user-menu-toggle': {
        const menu = $('#user-menu');
        menu.hidden = !menu.hidden;
        el.setAttribute('aria-expanded', String(!menu.hidden));
        break;
      }
      case 'toggle-theme': applyTheme(state.theme === 'dark' ? 'light' : 'dark'); if (state.route === '#/settings') rerender(); break;
      case 'set-theme': applyTheme(el.dataset.theme); rerender(); break;
      case 'logout': closeUserMenu(); logout(); break;

      case 'gallery-mode': state.gallery = el.dataset.mode === 'grid'; rerender(); break;
      case 'composer-attach': pickFiles('composer'); break;
      case 'composer-image': pickFiles('composer'); break;
      case 'composer-remove': state.composerAttachments.splice(Number(el.dataset.index), 1); refreshAttachmentStrips(); break;
      case 'composer-publish': publishPost(); break;

      case 'post-like': togglePostLike(id); break;
      case 'post-comment': openComments(id); state.openMenu = null; break;
      case 'close-comments': { const box = $('#comment-modal'); if (box) box.classList.remove('is-on'); break; }
      case 'post-reply-send': sendReply(id); break;
      case 'post-forward': state.openPanel = state.openPanel === 'forward:' + id ? null : 'forward:' + id; state.openMenu = null; rerender(); break;
      case 'post-forward-send': sendForward(id); break;
      case 'post-more': state.openMenu = state.openMenu === id ? null : id; rerender(); break;
      case 'post-delete': deletePost(id); break;
      case 'post-copy-link': {
        const url = location.origin + location.pathname + '#/dashboard';
        try { await navigator.clipboard.writeText(url); toast('Link copied to clipboard.', 'success'); }
        catch (_) { toast('Could not copy the link.'); }
        state.openMenu = null;
        rerender();
        break;
      }
      case 'view-image': viewImage(el.dataset.url); break;

      case 'conv-select': state.activeConv = id; state.openPanel = null; state.threadOpen = true; rerender(); scrollThreadToBottom(); break;
      case 'conv-back': state.threadOpen = false; rerender(); break;
      case 'note-publish': publishNote(); break;
      case 'note-attach': pickFiles('note'); break;
      case 'note-image': pickFiles('noteImage'); break;
      case 'note-remove': state.noteAttachments.splice(Number(el.dataset.index), 1); refreshAttachmentStrips(); break;
      case 'note-download': { if (el.dataset.url) { const a=document.createElement('a'); a.href=el.dataset.url; a.target='_blank'; a.rel='noopener'; a.download=''; a.click(); } break; }
      case 'message-send': sendMessage(); break;
      case 'message-attach': pickFiles('message'); break;
      case 'message-image': pickFiles('messageImage'); break;
      case 'message-remove': state.messageAttachments.splice(Number(el.dataset.index), 1); refreshAttachmentStrips(); break;
      case 'message-like': toggleMessageLike(id); break;
      case 'message-reply-toggle': state.openPanel = state.openPanel === 'reply:m:' + id ? null : 'reply:m:' + id; rerender(); break;
      case 'message-reply-send': sendMessageReply(id); break;
      case 'message-forward-toggle': state.openPanel = state.openPanel === 'forward:m:' + id ? null : 'forward:m:' + id; rerender(); break;
      case 'message-forward-send': sendMessageForward(id); break;
      case 'message-call': toast('Select a conversation on the left to start chatting.'); break;

      case 'ai-save-settings': {
        state.aiSettings.tone = ($('#ai-tone') || {}).value || 'concise';
        state.aiSettings.autoNav = !!($('#ai-autonav') || {}).checked;
        state.aiSettings.suggestions = !!($('#ai-suggestions') || {}).checked;
        safeSet(KEYS.ai, state.aiSettings);
        renderAIBody();
        toast('Assistant settings saved.', 'success');
        break;
      }
      case 'ai-toggle': toggleAI(); break;
      case 'new-post': {
        if (state.route !== '#/dashboard') { location.hash = '#/dashboard'; setTimeout(() => { const c = document.getElementById('composer-input'); if (c) c.focus(); }, 260); }
        else { const c = document.getElementById('composer-input'); if (c) { c.focus(); c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
        break;
      }
      case 'ai-close': toggleAI(false); break;
      case 'ai-clear': state.aiHistory = []; renderAIBody(); break;
      case 'ai-suggest': askAI(el.dataset.q); break;
      case 'ai-route': location.hash = el.dataset.route; closeSidebar(); break;
      default: break;
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id === 'auth-form') { e.preventDefault(); handleAuthSubmit(e); }
    else if (e.target.id === 'ai-form') { e.preventDefault(); askAI($('#ai-input').value); $('#ai-input').value = ''; }
    else if (e.target.id === 'profile-form') {
      e.preventDefault();
      const u = state.user;
      const newName = $('#pf-name').value.trim() || u.name;
      const newBio = $('#pf-bio').value.trim();
      u.name = newName; u.bio = newBio;
      const t = findThread(u.id); if (t) t.userId = u.id;
      state.users = state.users.map(x => x.id === u.id ? Object.assign({}, x, u) : x);
      state.posts.forEach(p => { if (p.author && p.author.id === u.id) p.author = Object.assign({}, p.author, u); });
      state.threads.forEach(t2 => t2.messages.forEach(m => { if (m.author && m.author.id === u.id) m.author = Object.assign({}, m.author, u); }));
      saveAuth();
      persistDemo();
      rerender();
      toast('Profile updated.', 'success');
      enqueue({ op: 'profile', name: newName, bio: newBio, avatar: u.avatar });
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'people-search') {
      state.peopleQuery = e.target.value;
      const q = state.peopleQuery.toLowerCase();
      $$('#people-grid .person').forEach(card => {
        card.hidden = !!q && !String(card.dataset.search || '').includes(q);
      });
      const pill = $('.page-head__actions .pill');
      if (pill) pill.textContent = $$('#people-grid .person:not([hidden])').length + ' shown';
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSidebar();
      closeUserMenu();
      if (state.aiOpen) toggleAI(false);
      const box = $('#lightbox');
      if (box) box.classList.remove('is-on');
    }
  });

  window.addEventListener('hashchange', handleRoute);

  /* ------------------------------------------------------------------
     17. Boot
     ------------------------------------------------------------------ */
  function boot() {
    $('#year').textContent = String(new Date().getFullYear());
    loadSettings();
    applyTheme(state.theme);
    loadAuth();
    loadCache();
    loadQueue();
    setAuthMode('login');
    setupDragAndDrop();
    setupDraggableFab();
    setupSyncListeners();
    initGoogle();
    if (state.user) {
      $('#auth-screen').classList.add('is-hidden');
      $('#app-shell').classList.remove('is-hidden');
      $('#ai-fab').classList.remove('is-hidden');
      if (!location.hash || location.hash === '#/login') location.hash = '#/dashboard';
      handleRoute();
      if (useApi()) { syncFromAPI(); flushQueue(); }
    startRealtime();
    } else {
      location.hash = '#/login';
      $('#auth-screen').classList.remove('is-hidden');
      $('#app-shell').classList.add('is-hidden');
    }
    // Small public handle for debugging / host integration — no secrets stored here.
    window.CCSCRApp = { config: CONFIG, state: state, askAI: askAI };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();


  function setupDraggableFab() {
    const fab = document.getElementById("ai-fab");
    if (!fab || fab.dataset.dragReady) return;
    fab.dataset.dragReady = "1";
    const KEY = "ccscr.aifab.v1";
    // restore
    try { const p = JSON.parse(localStorage.getItem(KEY) || "null"); if (p && typeof p.left === "number") { fab.style.left = p.left + "px"; fab.style.top = p.top + "px"; fab.style.right = "auto"; fab.style.bottom = "auto"; } } catch (_) {}
    let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false, moved = false;
    fab.addEventListener("pointerdown", (e) => {
      dragging = true; moved = false; sx = e.clientX; sy = e.clientY;
      const r = fab.getBoundingClientRect(); ox = r.left; oy = r.top;
      fab.classList.add("is-dragging"); fab.setPointerCapture(e.pointerId);
    });
    fab.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      const maxX = window.innerWidth - fab.offsetWidth, maxY = window.innerHeight - fab.offsetHeight;
      const left = Math.max(4, Math.min(maxX - 4, ox + dx)), top = Math.max(4, Math.min(maxY - 4, oy + dy));
      fab.style.left = left + "px"; fab.style.top = top + "px"; fab.style.right = "auto"; fab.style.bottom = "auto";
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false; fab.classList.remove("is-dragging");
      try { fab.releasePointerCapture(e.pointerId); } catch (_) {}
      const r = fab.getBoundingClientRect();
      try { localStorage.setItem(KEY, JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) })); } catch (_) {}
      if (moved) { const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); fab.removeEventListener("click", stop, true); }; fab.addEventListener("click", stop, true); }
    };
    fab.addEventListener("pointerup", end); fab.addEventListener("pointercancel", end);
  }
