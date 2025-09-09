/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AT_API_KEY: string
  readonly VITE_AT_BASE_ID: string
  readonly VITE_AT_TABLE: string
  readonly VITE_AT_CONTACTS_TABLE: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: string
    VUE_ROUTER_MODE: 'hash' | 'history' | 'abstract' | undefined
    VUE_ROUTER_BASE: string | undefined
  }
}
