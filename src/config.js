// ─── API Base URL ─────────────────────────────────────────────────────────────
//
//  Development  →  http://localhost:8000  (default)
//  Production   →  set VITE_API_URL in a .env file, e.g.:
//                  VITE_API_URL=https://your-production-server.com
//
// Change the fallback string below OR use a .env file — either works.
// ─────────────────────────────────────────────────────────────────────────────

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default API_BASE
