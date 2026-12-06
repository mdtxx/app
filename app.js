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
    link:       '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
    pin:        '<path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'
  };
  function icon(name, extra) {
    return '<svg ' + (extra ? extra + ' ' : '') + 'viewBox="0 0 24 24" aria-hidden="true" fill="none" ' +
      'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      (ICONS[name] || '') + '</svg>';
  }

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
     1. Demo data
     ------------------------------------------------------------------ */
  function makeDemoData() {
    const mins = (n) => new Date(Date.now() - n * 60000).toISOString();
    const users = [
      { id: 'u1', name: 'Dr. Evelyn Carter', email: 'admin@ccscr.edu', role: 'admin',   online: true,  bio: 'Head of Community & Communications', avatar: avatarURI('Evelyn Carter', 1) },
      { id: 'u2', name: 'Marcus Bennett',    email: 'marcus.bennett@ccscr.edu', role: 'teacher', online: true,  bio: 'Science faculty · Year 9', avatar: avatarURI('Marcus Bennett', 2) },
      { id: 'u3', name: 'Priya Raman',       email: 'priya.raman@ccscr.edu',    role: 'student', online: false, bio: 'Student council, Year 11', avatar: avatarURI('Priya Raman', 3) },
      { id: 'u4', name: 'Sofia Alvarez',     email: 'sofia.alvarez@ccscr.edu',  role: 'student', online: true,  bio: 'Photography Club', avatar: avatarURI('Sofia Alvarez', 4) },
      { id: 'u5', name: 'James Okafor',      email: 'james.okafor@ccscr.edu',   role: 'teacher', online: false, bio: 'Librarian', avatar: avatarURI('James Okafor', 5) },
      { id: 'u6', name: 'Aisha Rahman',      email: 'aisha.rahman@ccscr.edu',   role: 'staff',   online: true,  bio: 'Student services', avatar: avatarURI('Aisha Rahman', 6) }
    ];
    const byId = (id) => users.find(u => u.id === id);
    const att = (url, name, type, bytes) => ({
      url: url, publicId: 'demo/' + name.replace(/\W+/g, '').toLowerCase(),
      resourceType: type, format: (name.split('.').pop() || 'svg').toLowerCase(),
      name: name, bytes: bytes || 0
    });

    const posts = [
      {
        id: 'p1', author: byId('u2'), notice: false,
        text: 'The spring community garden is officially open 🌿 A huge thank you to everyone who donated seedlings and gave up a Saturday to build the raised beds. Come by after school — all are welcome.',
        attachments: [att(imageURI('Community Garden', 1), 'garden.svg', 'image', 0)],
        likes: ['u1', 'u3', 'u4', 'u6'], likeCount: 4,
        replies: [
          { id: 'r1', author: byId('u3'), text: 'The tomato plants look amazing!', createdAt: mins(180) },
          { id: 'r2', author: byId('u1'), text: 'Wonderful initiative, Marcus.', createdAt: mins(120) }
        ],
        forwards: 2, createdAt: mins(34)
      },
      {
        id: 'p2', author: byId('u1'), notice: true,
        text: 'Term 3 examination timetable is now published. Please review your subject columns and collect your candidate numbers from the front office before Monday.',
        attachments: [att(imageURI('Exam Timetable', 2), 'timetable.svg', 'image', 0),
                      att('data:application/pdf;base64,JVBERi0xLjQKJcOkw7zDtsOfCjIgMCBvYmoKPDwvTGVuZ3RoIDMgMCBSL0ZpbHRlci9GbGF0ZURlY29kZT4+CnN0cmVhbQoKZW5kc3RyZWFtCmVuZG9iago=', 'term3-timetable.pdf', 'raw', 184320)],
        likes: ['u2', 'u5'], likeCount: 2, replies: [], forwards: 5, createdAt: mins(220)
      },
      {
        id: 'p3', author: byId('u4'), notice: false,
        text: 'A few frames from the Photography Club showcase last week. Prints are available in the library until Friday 📷',
        attachments: [att(imageURI('Light & Shadow', 3), 'shot-1.svg', 'image', 0),
                      att(imageURI('Campus at Dusk', 4), 'shot-2.svg', 'image', 0)],
        likes: ['u1', 'u2', 'u3'], likeCount: 3, replies: [], forwards: 1, createdAt: mins(540)
      },
      {
        id: 'p4', author: byId('u3'), notice: false,
        text: 'Study group for Biology on Thursday at 4pm in Room 12 — we will go through the past-paper questions together. Bring your questions!',
        attachments: [], likes: ['u4'], likeCount: 1,
        replies: [{ id: 'r3', author: byId('u4'), text: 'I will be there!', createdAt: mins(400) }],
        forwards: 0, createdAt: mins(700)
      },
      {
        id: 'p5', author: byId('u5'), notice: true,
        text: 'Library opening hours are extended to 7pm on weekdays during the examination period. Quiet study rooms can be booked at the circulation desk.',
        attachments: [], likes: ['u1', 'u6', 'u2'], likeCount: 3, replies: [], forwards: 3, createdAt: mins(1500)
      },
      {
        id: 'p6', author: byId('u6'), notice: false,
        text: 'Lost & found: a navy blazer and a set of keys were handed in at student services. Ask at the front desk to claim them.',
        attachments: [], likes: [], likeCount: 0, replies: [], forwards: 0, createdAt: mins(2300)
      }
    ];

    const msg = (id, authorId, toId, text, minutes, extra) => Object.assign({
      id: id, author: byId(authorId), to: toId, text: text,
      attachments: [], likes: [], likeCount: 0, forwards: 0, createdAt: mins(minutes)
    }, extra || {});

    const threads = [
      { id: 't1', userId: 'u2', messages: [
        msg('m1', 'u2', 'u1', 'Hi Dr. Carter — do you have a moment to review the garden funding note?', 96),
        msg('m2', 'u1', 'u2', 'Of course, send it over and I will look at it this afternoon.', 92),
        msg('m3', 'u2', 'u1', 'Thank you. I have attached the summary here.', 88, { attachments: [att(imageURI('Budget Summary', 5), 'budget.svg', 'image', 0)] }),
        msg('m4', 'u1', 'u2', 'Received. The figures look reasonable — let us discuss at the weekly meeting.', 40)
      ]},
      { id: 't2', userId: 'u4', messages: [
        msg('m5', 'u4', 'u1', 'The showcase photos are ready to share. Would it be alright to post them on the community feed?', 300),
        msg('m6', 'u1', 'u4', 'Absolutely — they look fantastic. Please add a short caption and publish when ready.', 280)
      ]},
      { id: 't3', userId: 'u3', messages: [
        msg('m7', 'u3', 'u1', 'Could I get a letter of support for the inter-school debate tournament?', 1500),
        msg('m8', 'u1', 'u3', 'Happy to. Please send me the event details and the deadline.', 1440)
      ]},
      { id: 't4', userId: 'u6', messages: [
        msg('m9', 'u6', 'u1', 'The new student orientation pack is printed and ready for distribution.', 2600)
      ]}
    ];

    return { users: users, posts: posts, threads: threads };
  }

  /* ------------------------------------------------------------------
     2. State & persistence
     ------------------------------------------------------------------ */
  const state = {
    token: '',
    user: null,
    theme: 'dark',
    forceDemo: false,
    fallbackNotified: false,
    users: [], posts: [], threads: [],
    activeConv: null,
    route: '#/dashboard',
    gallery: false,
    peopleQuery: '',
    openPanel: null,      // e.g. 'reply:p1' | 'forward:m3'
    openMenu: null,
    composerAttachments: [],
    messageAttachments: [],
    aiOpen: false,
    aiHistory: [],
    aiSettings: { tone: 'concise', autoNav: true, suggestions: true, quickReplies: true }
  };

  function seedDemo(force) {
    const stored = force ? null : safeGet(KEYS.demo, null);
    const data = stored && stored.posts && stored.threads ? stored : makeDemoData();
    state.users = data.users || makeDemoData().users;
    state.posts = data.posts || [];
    state.threads = data.threads || [];
    if (!stored || force) persistDemo();
  }
  function persistDemo() {
    safeSet(KEYS.demo, { users: state.users, posts: state.posts, threads: state.threads });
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
  const useApi = () => !!apiBase() && !state.forceDemo;

  function findUser(id) {
    return state.users.find(u => u.id === id) || {
      id: id, name: 'Community member', email: '', avatar: avatarURI('Member', 0), role: 'member'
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
    if (!state.fallbackNotified) {
      toast(message || 'Backend unavailable — using local demo data.', 'error');
      state.fallbackNotified = true;
    }
    state.forceDemo = true;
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
    if (!res.ok) throw new Error('HTTP ' + res.status);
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
  async function syncFromAPI() {
    if (!useApi()) return;
    try {
      const [usersRes, postsRes] = await Promise.all([api('GET', '/api/users'), api('GET', '/api/posts')]);
      if (Array.isArray(usersRes.users) && usersRes.users.length) state.users = usersRes.users;
      if (Array.isArray(postsRes.posts)) state.posts = postsRes.posts;
      await Promise.all(state.users.filter(u => u.id !== (state.user && state.user.id)).slice(0, 12).map(async (u) => {
        try {
          const r = await api('GET', '/api/messages?with=' + encodeURIComponent(u.id));
          if (Array.isArray(r.messages) && r.messages.length) {
            const t = findThread(u.id);
            t.messages = r.messages;
          }
        } catch (_) { /* individual conversation failure is not fatal */ }
      }));
      persistDemo();
    } catch (err) {
      flagFallback();
    }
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
      ? 'Sign in to continue to your community.'
      : 'Create your Carmichael Collegiate account.';
    $('#auth-submit').textContent = mode === 'login' ? 'Sign in' : 'Create account';
    $('#name-field').hidden = mode !== 'register';
    $('#auth-password').setAttribute('autocomplete', mode === 'login' ? 'current-password' : 'new-password');
    $('#auth-error').hidden = true;
  }

  function makeDemoUser(name, email, role) {
    return {
      id: 'u1', name: name || email.split('@')[0].replace(/[._-]/g, ' '),
      email: email, role: role || (isAdmin({ email: email }) ? 'admin' : 'member'),
      online: true, bio: 'Community member', avatar: avatarURI(name || email, 1)
    };
  }

  async function authenticate(payload, mode) {
    const errEl = $('#auth-error');
    errEl.hidden = true;
    const btn = $('#auth-submit');
    btn.disabled = true;
    btn.textContent = 'Please wait…';
    try {
      if (useApi()) {
        const res = await api('POST', mode === 'register' ? '/api/auth/register' : '/api/auth/login', payload);
        state.token = res.token || '';
        state.user = res.user || { email: payload.email };
        saveAuth();
        await syncFromAPI();
      } else {
        state.token = 'demo-session';
        state.user = makeDemoUser(payload.name, payload.email);
        // Keep the seeded admin identity when exploring as the demo admin.
        const seeded = state.users.find(u => u.email && u.email.toLowerCase() === String(payload.email).toLowerCase());
        if (seeded) state.user = Object.assign({}, seeded);
        saveAuth();
      }
      enterApp();
      toast('Welcome, ' + String(state.user.name || 'there').split(' ')[0] + '!', 'success');
    } catch (error) {
      if (useApi()) flagFallback('Could not reach the server — signed you in locally instead.');
      state.token = 'demo-session';
      state.user = makeDemoUser(payload.name, payload.email);
      saveAuth();
      enterApp();
      toast('Signed in with local demo data.', 'success');
    } finally {
      btn.disabled = false;
      btn.textContent = mode === 'login' ? 'Sign in' : 'Create account';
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
              if (useApi()) {
                const res = await api('POST', '/api/auth/google', { idToken: response.credential });
                state.token = res.token || '';
                state.user = res.user;
              } else {
                state.token = 'demo-session';
                state.user = makeDemoUser('Google User', 'google.user@ccscr.edu', 'member');
              }
              saveAuth();
              enterApp();
              toast('Signed in with Google.', 'success');
            } catch (_) {
              flagFallback('Google sign-in unavailable — using local demo data.');
              state.token = 'demo-session';
              state.user = makeDemoUser('Google User', 'google.user@ccscr.edu', 'member');
              saveAuth();
              enterApp();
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
    const notices = state.posts.filter(p => p.notice || (p.author && p.author.role === 'admin')).length;
    const msgCount = state.threads.reduce((n, t) => n + t.messages.length, 0);
    const stats = [
      { label: 'Community members', num: state.users.length, icon: 'users', trend: 'Active' },
      { label: 'Published notices', num: notices, icon: 'notice', trend: 'This term' },
      { label: 'Messages', num: msgCount, icon: 'message', trend: 'In your threads' },
      { label: 'Shared files', num: state.posts.reduce((n, p) => n + ((p.attachments || []).length), 0), icon: 'file', trend: 'Across posts' }
    ];
    const recentPeople = state.users.filter(u => u.id !== me.id).slice(0, 4);

    return '<div class="page">' +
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
        (state.posts.length ? state.posts.map(postHTML).join('') : emptyState('Nothing published yet', 'Be the first to share an update.')) +
      '</div>' +

      '<aside class="side-stack">' +
        '<div class="card"><div class="card__head"><h3>People online</h3><a href="#/people" data-action="navigate" data-route="#/people" class="tiny muted">View all</a></div>' +
        '<div class="card__body"><div class="mini-list">' + recentPeople.map(u =>
          '<div class="mini-person">' + avatarImg(u, 'avatar--sm') + '<div><strong>' + esc(u.name) + '</strong>' +
          '<small>' + esc(u.role || 'member') + (u.online ? ' · online' : '') + '</small></div>' +
          (u.online ? '<span class="online-dot"></span>' : '') + '</div>'
        ).join('') + '</div></div></div>' +

        '<div class="card"><div class="card__head"><h3>Quick links</h3></div><div class="card__body"><div class="quick-links">' +
          '<a class="quick-link" href="#/notices" data-action="navigate" data-route="#/notices">' + icon('notice') + ' Read latest notices</a>' +
          '<a class="quick-link" href="#/messages" data-action="navigate" data-route="#/messages">' + icon('message') + ' Open your inbox</a>' +
          '<a class="quick-link" href="#/profile" data-action="navigate" data-route="#/profile">' + icon('users') + ' Update your profile</a>' +
          (isAdmin(me) ? '<a class="quick-link" href="#/admin" data-action="navigate" data-route="#/admin">' + icon('shield') + ' Administration</a>' : '') +
        '</div></div></div>' +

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
      '<div class="inline-panel"><p class="tiny muted" style="margin:0 0 8px">Forward this post to a community member</p>' +
      '<div class="inline-panel__row"><select class="input" id="forward-user-' + esc(post.id) + '">' +
      state.users.filter(u => u.id !== me.id).map(u => '<option value="' + esc(u.id) + '">' + esc(u.name) + '</option>').join('') +
      '</select><input class="input" id="forward-text-' + esc(post.id) + '" placeholder="Add a note (optional)" />' +
      '<button class="btn btn--primary btn--sm" data-action="post-forward-send" data-id="' + esc(post.id) + '">Send</button></div></div>' : '';
    const menuOpen = state.openMenu === post.id;
    const replies = (post.replies || []).map(r =>
      '<div class="reply">' + avatarImg(r.author, 'avatar--sm') + '<div class="reply__bubble"><strong>' + esc((r.author && r.author.name) || 'Member') +
      '</strong><p>' + esc(r.text) + '</p></div></div>'
    ).join('');

    return '<article class="card post" data-post="' + esc(post.id) + '">' +
      '<div class="post__head">' + avatarImg(post.author) +
        '<div class="post__meta"><strong>' + esc((post.author && post.author.name) || 'Community member') +
        (post.notice ? '<span class="post__role">Official notice</span>' : '') + '</strong>' +
        '<small title="' + esc(fullTime(post.createdAt)) + '">' + esc((post.author && post.author.role) || 'member') + ' · ' + ago(post.createdAt) + '</small></div>' +
        '<div class="post__more-wrap"><button class="icon-btn" data-action="post-more" data-id="' + esc(post.id) + '" aria-label="More options">' + icon('more') + '</button>' +
        (menuOpen ? '<div class="menu-pop">' +
          '<button data-action="post-copy-link" data-id="' + esc(post.id) + '">' + icon('link') + ' Copy link</button>' +
          (canDelete ? '<button class="danger" data-action="post-delete" data-id="' + esc(post.id) + '">' + icon('trash') + ' Delete post</button>' : '') +
          '</div>' : '') + '</div></div>' +
      '<p class="post__text">' + esc(post.text) + '</p>' +
      attachmentsHTML(post.attachments, state.gallery) +
      '<div class="post__actions">' +
        '<button class="action-btn' + (liked ? ' is-liked' : '') + '" data-action="post-like" data-id="' + esc(post.id) + '">' +
          icon('heart') + '<span>' + (post.likeCount || (post.likes || []).length || 0) + '</span></button>' +
        '<button class="action-btn" data-action="post-comment" data-id="' + esc(post.id) + '">' + icon('comment') + ' Comment' +
          ((post.replies || []).length ? ' · ' + post.replies.length : '') + '</button>' +
        '<button class="action-btn" data-action="post-forward" data-id="' + esc(post.id) + '">' + icon('forward') + ' Forward' +
          (post.forwards ? ' · ' + post.forwards : '') + '</button>' +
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
    if (useApi()) {
      try { const r = await api('POST', '/api/posts/' + encodeURIComponent(id) + '/like'); if (r.post) Object.assign(post, r.post); }
      catch (_) { flagFallback(); }
    }
  }
  async function publishPost() {
    const input = $('#composer-input');
    const text = input ? input.value.trim() : '';
    if (!text && !state.composerAttachments.length) { toast('Write something or attach a file first.', 'error'); return; }
    const post = {
      id: uid('p'), author: state.user, text: text,
      attachments: state.composerAttachments.slice(), likes: [], likeCount: 0,
      replies: [], forwards: 0, createdAt: new Date().toISOString(), notice: false
    };
    state.posts.unshift(post);
    state.composerAttachments = [];
    input.value = '';
    persistDemo();
    rerender();
    toast('Published to the community feed.', 'success');
    if (useApi()) {
      try {
        const fd = formDataFrom(text, post.attachments);
        const r = await api('POST', '/api/posts', fd, true);
        if (r.post) Object.assign(post, r.post, { author: state.user });
      } catch (_) { flagFallback(); }
    }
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
    if (useApi()) {
      try { const r = await api('POST', '/api/posts/' + encodeURIComponent(id) + '/reply', { text: text }); if (r.post) Object.assign(post, r.post, { author: post.author }); }
      catch (_) { flagFallback(); }
    }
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
    if (useApi()) {
      try { await api('POST', '/api/posts/' + encodeURIComponent(id) + '/forward', { text: note, toUserId: to }); }
      catch (_) { flagFallback(); }
    }
  }
  async function deletePost(id) {
    state.posts = state.posts.filter(p => p.id !== id);
    state.openMenu = null;
    persistDemo();
    rerender();
    toast('Post deleted.');
    if (useApi()) {
      try { await api('DELETE', '/api/posts/' + encodeURIComponent(id)); }
      catch (_) { flagFallback(); }
    }
  }

  /* ------------------------------------------------------------------
     9. Page: Notices
     ------------------------------------------------------------------ */
  function renderNotices() {
    const notices = state.posts.filter(p => p.notice || (p.author && (p.author.role === 'admin' || p.author.role === 'teacher')))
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
     10. Page: Messages
     ------------------------------------------------------------------ */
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
      threadHTML = emptyState('No conversations yet', 'Other members will appear here.');
    } else {
      const msgs = thread.messages.map(m => {
        const mine = (m.author && m.author.id) === me.id;
        const liked = (m.likes || []).includes(me.id);
        const fkey = 'forward:m:' + m.id;
        const rkey = 'reply:m:' + m.id;
        return '<div class="msg' + (mine ? ' is-mine' : '') + '">' + avatarImg(m.author, 'avatar--sm') +
          '<div class="msg__bubble">' +
          (m.replyTo ? '<div class="tiny muted" style="border-left:2px solid var(--border-strong);padding-left:8px;margin-bottom:6px">' +
            esc((m.replyTo.author && m.replyTo.author.name) || 'Member') + ': ' + esc(firstLine(m.replyTo.text)) + '</div>' : '') +
          (m.forwarded ? '<div class="tiny muted" style="font-weight:700;margin-bottom:4px">↻ Forwarded message</div>' : '') +
          (m.attachments || []).map(attachmentHTML).join('') +
          '<p>' + esc(m.text) + '</p>' +
          '<div class="msg__meta"><span>' + clock(m.createdAt) + '</span>' +
            '<button data-action="message-like" data-id="' + esc(m.id) + '" class="' + (liked ? 'is-liked' : '') + '">' +
              '♥ ' + (m.likeCount || (m.likes || []).length || 0) + '</button>' +
            '<button data-action="message-reply-toggle" data-id="' + esc(m.id) + '">Reply</button>' +
            '<button data-action="message-forward-toggle" data-id="' + esc(m.id) + '">Forward</button>' +
          '</div>' +
          (state.openPanel === rkey ? '<div class="inline-panel"><div class="inline-panel__row">' +
            '<input class="input" id="mreply-' + esc(m.id) + '" placeholder="Write a reply…" />' +
            '<button class="btn btn--primary btn--sm" data-action="message-reply-send" data-id="' + esc(m.id) + '">Send</button></div></div>' : '') +
          (state.openPanel === fkey ? '<div class="inline-panel"><div class="inline-panel__row">' +
            '<select class="input" id="mforward-' + esc(m.id) + '">' + others.map(u =>
              '<option value="' + esc(u.id) + '">' + esc(u.name) + '</option>').join('') + '</select>' +
            '<button class="btn btn--primary btn--sm" data-action="message-forward-send" data-id="' + esc(m.id) + '">Send</button></div></div>' : '') +
          '</div></div>';
      }).join('');
      threadHTML = '<div class="card thread">' +
        '<div class="thread__head">' + avatarImg(active) + '<div><strong>' + esc(active.name) + '</strong>' +
        '<small>' + esc(active.role || 'member') + (active.online ? ' · online' : '') + '</small></div>' +
        '<div style="flex:1"></div>' +
        '<button class="icon-btn" data-action="message-call" aria-label="Start conversation" title="New conversation">' + icon('plus') + '</button></div>' +
        '<div class="thread__body" id="thread-body">' + (msgs || '<div class="empty">No messages yet — say hello.</div>') + '</div>' +
        '<div class="thread__foot"><div class="thread__attach" id="message-attachments">' + chips + '</div>' +
        '<div class="thread__compose"><button class="icon-btn" data-action="message-attach" aria-label="Attach a file">' + icon('clip') + '</button>' +
        '<input class="input" id="message-input" placeholder="Message ' + esc(String(active.name).split(' ')[0]) + '…" aria-label="Your message" />' +
        '<button class="btn btn--primary btn--icon" data-action="message-send" aria-label="Send message">' + icon('send') + '</button></div></div></div>';
    }

    return '<div class="page"><div class="page-head"><div><h1>Messages</h1>' +
      '<p>Your conversations with the school community.</p></div>' +
      '<span class="pill">' + conversations.length + ' conversations</span></div>' +
      '<div class="msg-layout"><div class="card conv-list">' + conversations.map(u => {
        const t = findThread(u.id).messages;
        const last = t[t.length - 1];
        return '<button class="conv' + (state.activeConv === u.id ? ' is-active' : '') + '" data-action="conv-select" data-id="' + esc(u.id) + '">' +
          '<span class="avatar-wrap">' + avatarImg(u, 'avatar--sm') + (u.online ? '<span class="online-dot"></span>' : '') + '</span>' +
          '<span class="conv__body"><strong>' + esc(u.name) + '</strong><small>' + esc(last ? (last.author && last.author.id === me.id ? 'You: ' : '') + firstLine(last.text) : 'No messages yet') + '</small></span>' +
          '<span class="conv__time">' + (last ? ago(last.createdAt) : '') + '</span></button>';
      }).join('') + '</div>' + threadHTML + '</div></div>';
  }

  async function sendMessage() {
    if (!state.activeConv) return;
    const input = $('#message-input');
    const text = input ? input.value.trim() : '';
    if (!text && !state.messageAttachments.length) { toast('Type a message first.', 'error'); return; }
    const t = findThread(state.activeConv);
    const message = {
      id: uid('m'), author: state.user, to: state.activeConv, text: text,
      attachments: state.messageAttachments.slice(), likes: [], likeCount: 0, forwards: 0,
      createdAt: new Date().toISOString()
    };
    t.messages.push(message);
    state.messageAttachments = [];
    persistDemo();
    rerender();
    scrollThreadToBottom();
    if (useApi()) {
      try {
        const fd = formDataFrom(text, message.attachments, { to: state.activeConv });
        const r = await api('POST', '/api/messages', fd, true);
        if (r.message) Object.assign(message, r.message, { author: state.user });
      } catch (_) { flagFallback(); }
    }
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
  }
  function sendMessageReply(id) {
    const input = $('#mreply-' + CSS.escape(id));
    const text = input ? input.value.trim() : '';
    if (!text) return;
    let source = null, thread = null;
    state.threads.forEach(t => t.messages.forEach(m => { if (m.id === id) { source = m; thread = t; } }));
    if (!source || !thread) return;
    thread.messages.push({
      id: uid('m'), author: state.user, to: thread.userId, text: text,
      attachments: [], likes: [], likeCount: 0, forwards: 0, createdAt: new Date().toISOString(),
      replyTo: { author: source.author, text: source.text }
    });
    state.openPanel = null;
    persistDemo();
    rerender();
    scrollThreadToBottom();
  }
  function sendMessageForward(id) {
    const to = ($('#mforward-' + CSS.escape(id)) || {}).value;
    if (!to) return;
    let source = null;
    state.threads.forEach(t => t.messages.forEach(m => { if (m.id === id) source = m; }));
    if (!source) return;
    const target = findThread(to);
    target.messages.push({
      id: uid('m'), author: state.user, to: to, text: source.text,
      attachments: (source.attachments || []).slice(), likes: [], likeCount: 0, forwards: 0,
      createdAt: new Date().toISOString(), forwarded: true
    });
    source.forwards = (source.forwards || 0) + 1;
    state.activeConv = to;
    state.openPanel = null;
    persistDemo();
    rerender();
    scrollThreadToBottom();
    toast('Message forwarded to ' + findUser(to).name + '.', 'success');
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
      '<p>' + (admin ? 'All community members and their roles.' : 'Community directory.') + '</p></div>' +
      '<div class="page-head__actions"><div class="search-bar">' + icon('search') +
      '<input id="people-search" class="input" type="search" placeholder="Search people…" value="' + esc(state.peopleQuery) + '" aria-label="Search people" />' +
      '</div><span class="pill">' + list.length + ' shown</span></div></div>' +
      (admin ? '<div class="card" style="padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;gap:10px">' +
        icon('shield') + '<span class="tiny muted">Administrator view — showing all <strong>' + state.users.length + '</strong> registered accounts.</span></div>' : '') +
      (list.length ? '<div class="people-grid" id="people-grid">' + list.map(u =>
        '<article class="card person" data-search="' + esc([u.name, u.email, u.role].join(' ').toLowerCase()) + '">' +
        '<span class="avatar-wrap">' + avatarImg(u) + (u.online ? '<span class="online-dot"></span>' : '<span class="online-dot online-dot--off"></span>') + '</span>' +
        '<div class="person__info"><strong>' + esc(u.name) + '</strong><small>' + esc(u.email) + '</small>' +
        '<div class="person__row"><span class="pill">' + esc(u.role || 'member') + '</span>' +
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
      '<h2>' + esc(u.name) + '</h2><p>' + esc(u.email) + ' · <span class="pill">' + esc(u.role || 'member') + '</span></p></div></div>' +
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
        '<div class="setting-row"><div class="setting-row__text"><strong>Reply hints</strong><small>Answer common questions locally when offline.</small></div>' +
        '<label class="switch"><input type="checkbox" id="ai-quick"' + (a.quickReplies ? ' checked' : '') + ' /><span class="switch__track"></span></label></div>' +
        '<div style="padding-top:16px"><button class="btn btn--primary" data-action="ai-save-settings">Save AI settings</button></div>' +
      '</div></div>' +

      '<div class="card"><div class="card__head"><h3>Workspace data</h3></div><div class="card__body">' +
        '<div class="setting-row"><div class="setting-row__text"><strong>Demo data</strong><small>Restore the original sample posts, messages and people.</small></div>' +
        '<button class="btn btn--ghost btn--sm" data-action="reset-demo">Reset</button></div>' +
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
        '<td class="muted">' + esc(u.email) + '</td><td><span class="pill">' + esc(u.role || 'member') + '</span></td>' +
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
    $('#sidebar-user').innerHTML = avatarImg(me, 'avatar--sm') + '<div><strong>' + esc(me.name || 'Member') + '</strong>' +
      '<small>' + esc(me.role || 'member') + '</small></div>';
    $('#user-menu-head').innerHTML = '<strong>' + esc(me.name || 'Member') + '</strong><small>' + esc(me.email || '') + '</small>';
    $('#nav-notice-count').textContent = String(state.posts.filter(p => p.notice || (p.author && p.author.role === 'admin')).length);
    $('#nav-msg-dot').hidden = state.threads.every(t => t.messages.length === 0);
    const admin = isAdmin(me);
    $('#admin-nav-label').hidden = !admin;
    const adminLink = $('[data-route="#/admin"]');
    if (adminLink) adminLink.hidden = !admin;
    $('#status-text').textContent = !apiBase() ? 'Demo workspace' : (state.forceDemo ? 'Offline · demo data' : 'Connected · API');
  }

  function updateNav() {
    $$('.nav__item').forEach(a => a.classList.toggle('is-active', a.dataset.route === state.route));
  }

  function rerender() {
    if (!state.user) return;
    const scroll = window.scrollY;
    const route = ROUTES[state.route] || ROUTES['#/dashboard'];
    const outlet = $('#outlet');
    outlet.innerHTML = route.render();
    updateNav();
    updateChrome();
    window.scrollTo(0, scroll);
    scrollThreadToBottom();
  }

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
    fileInput.accept = context === 'message' ? 'image/*,.pdf,.doc,.docx,.txt' : 'image/*,.pdf,.doc,.docx,.txt';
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
        if (context === 'message') state.messageAttachments.push(attachment);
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
  }
  function setupDragAndDrop() {
    const target = (el) => el && el.closest ? el.closest('.composer__input, .thread__compose .input') : null;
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
      handleFiles(e.dataTransfer.files, t.classList.contains('composer__input') ? 'composer' : 'message');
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

  function localAIAnswer(raw) {
    const text = String(raw || '').toLowerCase();
    const has = (words) => words.some(w => text.includes(w));
    const ans = (reply, route) => ({ reply, route: route || null });
    if (!state.aiSettings.quickReplies) {
      return ans('I can help with that once a backend is configured. In the meantime, try asking about the dashboard, notices, messages or people.');
    }
    const appWords = ['dashboard', 'notice', 'message', 'post', 'publish', 'people', 'profile', 'setting', 'admin',
      'like', 'comment', 'reply', 'forward', 'gallery', 'upload', 'file', 'image', 'photo', 'school', 'class',
      'student', 'teacher', 'account', 'login', 'assistant', 'app', 'page', 'home', 'feed', 'inbox',
      'timetable', 'exam', 'schedule', 'where', 'show', 'open', 'take me', 'navigate'];
    if (!has(appWords)) {
      return ans('I’m Leno Assist, the CCSCR in-app assistant. I can only help with app features and navigation — ask me about notices, messages, posts or where to go.');
    }
    if (has(['publish', 'post', 'share', 'create', 'write'])) return ans('Use the Publish card at the top of the Dashboard. Type your update, optionally drop in an image or file, then press Publish. Your post appears in the activity feed immediately.', '#/dashboard');
    if (has(['who messaged', 'who message', 'inbox', 'message', 'chat', 'conversation'])) return ans('You have ' + state.threads.filter(t => t.messages.length).length + ' conversations. Open Messages to read and reply to your classmates and staff.', '#/messages');
    if (has(['notice', 'announcement', 'update info', 'timetable', 'exam', 'schedule'])) return ans('Official announcements — including the term timetable and library hours — live on the Notices page.', '#/notices');
    if (has(['people', 'student', 'teacher', 'member', 'directory', 'who is', 'contact'])) return ans('The People directory lists every community member with their role and online status. ' + (isAdmin(state.user) ? 'As an administrator you can see all accounts.' : ''), '#/people');
    if (has(['dashboard', 'home', 'overview', 'activity', 'feed'])) return ans('Your Dashboard shows key stats, the publish composer and the full community activity feed.', '#/dashboard');
    if (has(['profile', 'my info', 'account details', 'edit profile', 'bio'])) return ans('You can update your name, email and bio on the Profile page. Changes are saved to your local session in demo mode.', '#/profile');
    if (has(['setting', 'theme', 'dark', 'light', 'preference', 'ai'])) return ans('Settings lets you switch between dark and light themes and tune how I respond, including auto-navigation.', '#/settings');
    if (has(['admin', 'control', 'manage user'])) return ans(isAdmin(state.user) ? 'Administrator controls are available in the sidebar — including the full account table.' : 'Administrator controls are only visible to admin accounts.', isAdmin(state.user) ? '#/admin' : '#/people');
    if (has(['like', 'comment', 'reply', 'forward', 'gallery', 'grid'])) return ans('On each post you can like, comment, forward and switch between list and gallery views using the icons above the feed. Use the ⋯ menu to delete your own posts.', '#/dashboard');
    if (has(['hello', 'hi', 'hey', 'help', 'what can you do'])) return ans('I can explain any part of CCSCR and jump to the right page. Try “show my dashboard”, “who messaged me” or “show latest notices”.', null);
    return ans('I can help you navigate CCSCR. Ask about the dashboard, notices, messages, people, your profile or settings — or describe what you want to do.', '#/dashboard');
  }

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
    if (useApi()) {
      try {
        const history = state.aiHistory.slice(-8, -1).map(h => ({ role: h.role === 'user' ? 'user' : 'assistant', content: h.text }));
        result = await api('POST', '/api/ai/chat', { message: text, history: history });
      } catch (_) {
        flagFallback('Assistant offline — using local answers.');
        result = localAIAnswer(text);
      }
    } else {
      await new Promise(resolve => setTimeout(resolve, 380));
      result = localAIAnswer(text);
    }
    typing.remove();
    let reply = (result && result.reply) || 'I am here to help.';
    if (state.aiSettings.tone === 'formal') reply = reply.replace(/I’m/g, 'I am').replace(/I'm/g, 'I am');
    if (state.aiSettings.tone === 'friendly') reply = reply.replace(/\.$/, ' 😊');
    const route = result && result.route && ROUTES[result.route] ? result.route : null;
    state.aiHistory.push({ role: 'bot', text: reply, route: route });
    renderAIBody();
    if (route && state.aiSettings.autoNav && state.route !== route) {
      location.hash = route;
      toast('Leno Assist opened ' + routeName(route) + '.', 'success');
    }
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
      case 'demo-login': {
        authenticate({ name: 'Dr. Evelyn Carter', email: 'admin@ccscr.edu', password: 'demo' }, 'login');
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

      case 'conv-select': state.activeConv = id; state.openPanel = null; rerender(); break;
      case 'message-send': sendMessage(); break;
      case 'message-attach': pickFiles('message'); break;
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
        state.aiSettings.quickReplies = !!($('#ai-quick') || {}).checked;
        safeSet(KEYS.ai, state.aiSettings);
        renderAIBody();
        toast('Assistant settings saved.', 'success');
        break;
      }
      case 'reset-demo': {
        seedDemo(true);
        const match = state.users.find(u => u.email && state.user && u.email.toLowerCase() === String(state.user.email).toLowerCase());
        if (match) { state.user = Object.assign({}, match); saveAuth(); }
        state.activeConv = null;
        rerender();
        toast('Demo data restored.', 'success');
        break;
      }
      case 'ai-toggle': toggleAI(); break;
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
      u.name = $('#pf-name').value.trim() || u.name;
      u.email = $('#pf-email').value.trim() || u.email;
      u.bio = $('#pf-bio').value.trim();
      u.avatar = avatarURI(u.name, 1);
      const t = findThread(u.id); if (t) t.userId = u.id;
      state.users = state.users.map(x => x.id === u.id ? Object.assign({}, x, u) : x);
      state.posts.forEach(p => { if (p.author && p.author.id === u.id) p.author = Object.assign({}, p.author, u); });
      state.threads.forEach(t2 => t2.messages.forEach(m => { if (m.author && m.author.id === u.id) m.author = Object.assign({}, m.author, u); }));
      saveAuth();
      persistDemo();
      rerender();
      toast('Profile updated.', 'success');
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
    seedDemo(false);
    setAuthMode('login');
    setupDragAndDrop();
    initGoogle();
    if (state.user) {
      $('#auth-screen').classList.add('is-hidden');
      $('#app-shell').classList.remove('is-hidden');
      $('#ai-fab').classList.remove('is-hidden');
      if (!location.hash || location.hash === '#/login') location.hash = '#/dashboard';
      handleRoute();
      if (useApi()) syncFromAPI();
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
