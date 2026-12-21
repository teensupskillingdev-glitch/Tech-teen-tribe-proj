/// <reference types="vite/client" />

// The VITE_ variables from the API reference. A typo in a name is now a type error.
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string
  /** "true" while the backend is being built */
  readonly VITE_USE_MOCKS?: string
  /** Comma-separated features already on the real API, e.g. "public,contributions" */
  readonly VITE_LIVE_FEATURES?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** package.json "version", set in vite.config.ts */
declare const __APP_VERSION__: string
