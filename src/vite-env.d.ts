/// <reference types="vite-plugin-pwa/vanillajs" />

interface ImportMetaEnv {
  /** Where the backend lives, for example https://bill-lens.example. Empty: the same website. Public. */
  readonly VITE_API_BASE_URL?: string;
}
