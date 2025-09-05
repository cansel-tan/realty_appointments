# Realty Appointments

A Vue 3 + TypeScript application for managing real estate appointments with Airtable integration.

## Environment Setup

1. Copy the environment template:
   ```sh
   cp .env.example .env
   ```

2. Fill in your Airtable credentials in `.env`:
   ```
   VITE_AIRTABLE_API_KEY=your_api_key_here
   VITE_AIRTABLE_BASE_ID=your_base_id_here
   VITE_AIRTABLE_TABLE_APPOINTMENTS=Appointments
   VITE_AIRTABLE_TABLE_AGENCIES=Agencies
   ```

3. Get your Airtable credentials:
   - API Key: Visit [Airtable Account](https://airtable.com/account) → Personal access tokens
   - Base ID: Found in your Airtable base URL or API documentation

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
