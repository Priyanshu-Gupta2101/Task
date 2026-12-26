/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the REST API. Unset = in-memory mock API. */
  readonly VITE_API_URL?: string;
  /** Mock API latency in ms (default 450). */
  readonly VITE_MOCK_LATENCY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
