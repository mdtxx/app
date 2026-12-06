/**
 * CCSCR — configuration
 * ----------------------
 * This file is intentionally plain JavaScript so a static host can serve it
 * as-is. Edit the three values below and reload the app. No build step needed.
 *
 * You can also override these at runtime (handy for "git pull" workflows where
 * you do not want to edit tracked files) by defining `window.CCSCR_CONFIG`
 * before this script runs, or by setting values in your browser console:
 *
 *   CCSCR_CONFIG.API_BASE = 'https://your-api.vercel.app';
 *   location.reload();
 */
window.CCSCR_CONFIG = {
  /**
   * API_BASE — base URL of the deployed backend.
   *
   * Leave empty ('') to run fully in DEMO MODE with realistic local data.
   * Set it to your backend root, WITHOUT a trailing slash, for example:
   *
   *   API_BASE: 'https://ccscr-api.vercel.app'
   *
   * When set, the app talks to that server using the exact API contract in
   * README.md. If a request fails, the app quietly falls back to demo data
   * and shows a small, non-blocking toast so the UI never dead-ends.
   */
  API_BASE: 'https://backend-7mjv-mdtxx.vercel.app',

  /**
   * DEMO_MODE — keep the interface alive before a backend exists.
   *
   * true  = seed local sample posts / users / messages and persist changes
   *         in localStorage (likes, replies, new posts, etc.).
   * false = require a working API_BASE. (If API_BASE is empty this is forced
   *         back to true internally so the app is never a blank screen.)
   */
  DEMO_MODE: false,

  /**
   * GOOGLE_CLIENT_ID — Google Identity Services OAuth client ID.
   *
   * Create one in Google Cloud Console -> APIs & Services -> Credentials ->
   * "OAuth client ID" (Web application). Add your Vercel domain to
   * "Authorised JavaScript origins". Then paste the ID here:
   *
   *   GOOGLE_CLIENT_ID: '1234567890-abcdefgh.apps.googleusercontent.com'
   *
   * Leave empty ('') to show a friendly, disabled "Continue with Google"
   * button with an explanatory tooltip.
   */
  GOOGLE_CLIENT_ID: ''
};
