# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

## AI chat

From the repository root, run `cd nocturne`, then `npx vercel dev`. On first launch, link the intended Vercel project and choose Vite. For local testing, use the server-only settings in `.env.local`. For a deployment, configure the same names in the Vercel project and set its root directory to `nocturne`.

| Variable | Value |
| --- | --- |
| AI_API_KEY | Gemini API key |
| AI_MODEL | gemini-3.1-flash-lite |
| AI_BASE_URL | https://generativelanguage.googleapis.com/v1beta/openai |
| DAILY_CAP | 300 |

The endpoint accepts up to six recent messages and basic hobby progress. Conversations stay in page memory. The function enforces 20 requests per IP per rolling hour and the daily UTC limit in memory per warm function instance. Instances and restarts have independent counters.

1. Open the local URL that Vercel prints. Click the creature on the home page, send “Hello”, and close with Escape. Open a hobby, click the creature, and send “I remember my first sketch” followed by “Please suggest a two-minute step.” Click **Add this step**, close chat, and inspect the first goal under **Goals & Steps**. A memory suggestion saves to the memory shrine only when accepted.
2. To check offline behavior, temporarily empty AI_API_KEY in the active local server environment, restart the dev server, and choose **I have 5 minutes** in a hobby. A scripted step is still available. Restore the key and restart to resume live replies. Plain `npm run dev` also exercises fallback.
3. To check the crisis branch, enter the test phrase “envie de mourir”. The support reply appears immediately, the chips disable, and the Network panel shows no chat request. Send an ordinary typed message to continue.
4. To check the session cap, send 30 ordinary messages in one page session. Message 31 gives a closing line; later messages use scripted replies. Keeping the Network panel open shows requests stop after turn 30. Reloading starts a new session.
5. Run `node --test tests/chat-*.test.mjs` for the chat checks, or `npm test` for the full suite.
