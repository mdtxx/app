# Carmichael Collegiate (CCSCR)

A premium, monochrome community & admin dashboard for the Carmichael Collegiate school community. Built as a **plain HTML / CSS / JavaScript static app** — no build step, no framework, no secrets in source.

- Dark theme by default, with a light theme toggle.
- Hash-based routing so it works on any static host (including opening `index.html` directly or via a git-pull workflow in the "hop web" app).
- Fully functional **demo mode** out of the box, with interactions persisted in `localStorage`.
- Optional real backend + Google sign-in, configured through `config.js`.

---

## 1. Run locally

No installation needed. Either:

- Open `index.html` directly in a browser, **or**
- Serve the folder with any static server, e.g.:

```bash
cd ccscr-app
python3 -m http.server 8080
# then visit http://localhost:8080
```

On first load you will land on the sign-in screen. Use **"Explore demo"** to jump straight in, or type any email/password (use `admin@ccscr.edu` to see admin controls).

Demo accounts:

| Email | Role | Notes |
| --- | --- | --- |
| `admin@ccscr.edu` | Admin | Sees admin controls and all users |
| `anyone@example.com` | Member | Standard community member |

Any password works in demo mode (there is no server to verify it).

---

## 2. Configuration

All configuration lives in **`config.js`** as `window.CCSCR_CONFIG`:

```js
window.CCSCR_CONFIG = {
  API_BASE: '',          // e.g. 'https://ccscr-api.vercel.app'
  DEMO_MODE: true,       // keep demo data alive before backend is ready
  GOOGLE_CLIENT_ID: ''   // Google Identity Services client ID
};
```

### Connect a backend

Set `API_BASE` to your deployed backend root (no trailing slash). The app will call the API contract below and fall back to demo data with a small toast if a request fails. If `API_BASE` is empty, demo mode is forced on.

### Enable Google sign-in

1. In Google Cloud Console, create an **OAuth client ID** of type *Web application*.
2. Add your deployed domain to **Authorised JavaScript origins** (and `http://localhost:8080` for local testing).
3. Paste the client ID into `GOOGLE_CLIENT_ID`.
4. The Google Identity Services script is loaded from `accounts.google.com` **only when** the ID is present.

With no client ID, the "Continue with Google" button is visibly disabled with a tooltip explaining how to enable it.

### Overriding config without editing tracked files

For git-pull workflows, set values before the app boots (e.g. in a small untracked `local-config.js` loaded before `config.js`):

```html
<script>window.CCSCR_CONFIG = { API_BASE: 'https://…', DEMO_MODE: true, GOOGLE_CLIENT_ID: '' };</script>
<script src="config.js"></script>
```

---

## 3. Deploy to Vercel (static)

1. Push this folder to a new GitHub repository named **`app`**.
2. In Vercel, choose **Add New → Project → Import** that repository.
3. Framework preset: **Other** (or leave default). Build command: leave **empty**. Output directory: `.` (root) — `index.html` must be served directly.
4. Deploy. Vercel serves `index.html` at `/` and hash routes (`#/dashboard`, etc.) work without any rewrites.

No environment variables are required; configuration is in `config.js`.

> If you prefer Vercel CLI: `vercel --prod` from this directory with no build settings.

---

## 4. API contract (for the backend)

All responses are JSON. Protected calls send `Authorization: Bearer <token>`. Uploads use `multipart/form-data`.

| Method | Endpoint | Body | Response |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | `{name,email,password}` | `{token,user}` |
| POST | `/api/auth/login` | `{email,password}` | `{token,user}` |
| POST | `/api/auth/google` | `{idToken}` | `{token,user}` |
| GET | `/api/auth/me` | — | `{user}` |
| GET | `/api/users` | — | `{users:[...],count}` |
| GET | `/api/posts` | — | `{posts:[...]}` |
| POST | `/api/posts` | FormData: `text`, `file` | `{post}` |
| POST | `/api/posts/:id/like` | — | `{post}` |
| POST | `/api/posts/:id/reply` | `{text}` | `{post}` |
| POST | `/api/posts/:id/forward` | `{text?,toUserId?}` | `{post}` |
| DELETE | `/api/posts/:id` | — | `{ok}` |
| GET | `/api/messages?with=<userId>` | — | `{messages:[...]}` |
| POST | `/api/messages` | FormData: `to`, `text`, `file` | `{message}` |
| POST | `/api/ai/chat` | `{message,history?}` | `{reply,route?}` |

**Post shape**

```json
{
  "id": "p1",
  "author": { "id": "u1", "name": "…", "email": "…", "avatar": "…" },
  "text": "…",
  "attachments": [{ "url": "…", "publicId": "…", "resourceType": "image", "format": "svg", "name": "…", "bytes": 0 }],
  "likes": ["u2"], "likeCount": 1,
  "replies": [{ "id": "r1", "author": {}, "text": "…", "createdAt": "…" }],
  "forwards": 0,
  "createdAt": "…"
}
```

**Message shape** — same idea with `to` / `author` fields.

The AI endpoint may return an optional `route` such as `#/dashboard`, `#/messages`, `#/notices`, `#/people`. The client navigates to it automatically (can be disabled in Settings).

---

## 5. Features

- **Auth** — sign in / sign up tabs, Google button, admin-role detection by email.
- **Dashboard** — greeting, stat cards, publish composer with drag & drop attachments, activity feed with like / reply / forward / delete, image gallery & grid toggle.
- **Notices** — official notices feed (filtered from admin posts).
- **Messages** — conversation list + thread view, send / reply / forward / like with attachments.
- **People** — searchable directory with avatars, roles and online dots; admin sees everyone.
- **Profile & Settings** — edit profile, theme switch, AI assistant settings, logout.
- **Gemini AI assistant** — floating button on every screen; calls `/api/ai/chat` when a backend is configured, otherwise uses a smart local keyword fallback that still navigates to the right page.

---

## 6. Files

| File | Purpose |
| --- | --- |
| `index.html` | SPA shell (auth, sidebar, topbar, outlet, AI panel, toasts) |
| `styles.css` | Complete monochrome design system + light/dark themes |
| `app.js` | All application logic (vanilla JS, ES2020+) |
| `config.js` | Editable runtime configuration |
| `README.md` | This guide |
| `.gitignore` | Keeps secrets and junk out of git |

No secrets, API keys, or tokens are hardcoded anywhere. User sessions live in the browser's `localStorage` only.
