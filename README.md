# Apsychos

Apsychos is a haunted archive for hobbies you once loved. Each hobby has a folder where you can leave a memory, plan a small next step, or record a few minutes spent making something again. El, the creature who shares the attic, can keep you company. As you complete steps and finish sessions, the room grows warmer.

The archive runs in your browser without an account. Gemini powers the optional live conversation with El. The rest of the app, including scripted chat, runs with just the frontend.

## Run locally

Use Node.js 24 and npm. From the repository root, run:

```sh
cd nocturne
npm ci
npm run dev
```

Open the local address Vite prints, usually `http://localhost:5173`. Choose **Create a new hobby** for your first visit. This setup includes the archive, timer, journal, character scenes, audio, and scripted chat. For live Gemini replies, follow [Live chat setup](#live-chat-setup).

## A first visit

1. Choose **Create a new hobby**. Give it a name, say roughly when and why you stopped, and optionally describe what you miss or where you left off. Apsychos creates a **First steps** goal with a suggestion based on your answers.
2. Open **Overview** to see **Tonight’s task**, the first unfinished step. **Open goal** takes you to its checklist. Under **Goals & Steps**, you can add your own goals, edit steps, and mark them complete.
3. In the **Session ledger**, choose **Start**, then **Pause**, **Resume**, or **Finish session**. The ledger shows tracked time, finished sessions, and the proportion of steps completed. A running timer survives a reload.
4. Open **Notes** for your notebook. In **Memories**, save a caption or photograph in the **Memory shrine**, revisit your **Comeback story**, or add photos and videos to the **Field journal**.
5. When you return, **Continue where you left off** reopens your last active hobby. If you want to put a hobby away, open **Settings → Light a farewell candle**, optionally leave a note, and choose **Retire with honors**. To bring it back, open **Retired hobbies**, select the folder, and choose **Settings → Revive hobby**.

## El, sound, and motion

El sits on the opening screen and stands facing you after you enter the app. Click El, or focus **Talk to the creature** with the keyboard and press Enter. Chat opens as a side panel on desktop and a bottom sheet on small screens. Escape or **Close** returns focus to El.

Try **I have 5 minutes** inside a hobby. When El offers a step, **Add this step** saves it to the hobby’s first goal. **Save this memory** adds an offered memory to the shrine. You can also chat on the main menu. Saving either kind of suggestion requires an open hobby, and saving a step requires a goal.

**Motion** controls character movement. **Music** controls the soundtrack and interface sounds together and starts muted on a fresh visit. Both controls remember your preference in the current browser.

## Storage and backups

| Data | Where it lives |
| --- | --- |
| Hobby folders, goals, steps, notes, keepsakes, session history, timer state, and last active hobby | Browser local storage for the current site |
| Field journal photos and videos | Browser local storage as encoded media. Older journals can also be read from IndexedDB. |
| Chat history | Page memory, grouped by hobby, with a separate main-menu conversation. Reloading clears it. |
| Music and motion preferences | Browser local storage, separate from the archive backup |

To move between devices or browser profiles, choose **Browse library → Archive backup → Export archive**. The downloaded `apsychos-archive.json` includes folders, their session and memory data, journal media, and the last active hobby. On the destination, choose **Import archive**, select the file, and review the replacement prompt. **Confirming replaces the destination archive**, so export it first if you want to keep a copy.

The backup contains readable personal content, including embedded media. Clearing the site’s browser data can erase the local archive. If saving media fails, try a smaller file or check the browser’s available storage. A shrine photograph must be a PNG, JPEG, or WebP of 900,000 bytes or less.

## Live chat setup

The browser sends a request to the app’s own `POST /api/chat` endpoint. The Vercel function holds the provider key and calls Gemini through its OpenAI-compatible chat completions endpoint.

1. In `nocturne/`, copy `.env.example` to `.env.local` if you do not already have a local configuration. The latter is ignored by Git.
2. Set the following server-side variables. Keep the key out of client source and variables prefixed with `VITE_`.
3. From `nocturne/`, run `npx vercel dev`. Link the intended project if the CLI prompts you. Open the URL it prints. Plain `npm run dev` serves the frontend and exercises the scripted fallback.

| Variable | Local setting |
| --- | --- |
| `AI_API_KEY` | Your Gemini API key |
| `AI_MODEL` | `gemini-3.1-flash-lite` is the model tested with this project |
| `AI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai` |
| `DAILY_CAP` | `300` for the project’s daily request limit |

### What reaches Gemini

A live request carries up to six recent chat messages and a small hobby summary: the name, completion percentage, completed and total step counts, and the next task title when available. Notebook text, shrine entries, and journal media are outside that summary. Anything you type into chat can be part of the conversation sent to the provider. The app’s endpoint logs response status and elapsed time.

Both the client and server check for a set of English and French crisis phrases. A match returns a fixed support message and bypasses the model. Provider errors, missing credentials, invalid replies, timeouts, and rate limits switch the conversation to scripted replies. After 30 user messages in a page session, the next ordinary message gets a closing line and subsequent replies use scripts.

The endpoint limits provider calls to 20 per IP per rolling hour and a configurable total per UTC day. These counters live in each warm serverless instance. Restarts and multiple instances make the daily cap a best-effort limit.

## Deploy to Vercel

| Project setting | Value |
| --- | --- |
| Root Directory | `nocturne` |
| Framework Preset | Vite |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Import the repository into Vercel, apply these settings, and add the four server variables to the environments that need live chat. Deploy the project so Vercel builds the frontend and includes `api/chat.ts` as a function. Redeploy after changing the hosted environment variables. A static host serving only `dist/` supports the archive and scripted chat.

## Deploy to GitHub Pages

The `Deploy to GitHub Pages` workflow builds the `nocturne/` app and publishes it at [malakazz18.github.io/apsychos](https://malakazz18.github.io/apsychos/). It runs on pushes to `main` and can also be started manually from the Actions tab. The archive and scripted chat work on Pages; live Gemini chat needs the Vercel API function and is not included in this static deployment.

## Development and verification

Run these commands from `nocturne/`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npx vercel dev` | Run the frontend and local serverless function |
| `npm test` | Run Node tests for archive backup, progress, character motion, and chat |
| `node --test tests/chat-*.test.mjs` | Run the chat client and server tests |
| `npm run lint` | Run ESLint |
| `npm run build` | Type-check the project and build the frontend into `dist/` |
| `npm run preview` | Serve the built frontend locally |

For a quick end-to-end check:

- **Archive:** Create a hobby, complete a step, finish a short session, add a memory, and reload. Reopen it with **Continue where you left off** and check the step, ledger, and shrine. Export the archive and import it in a second browser profile to verify the backup.
- **Live chat:** With `vercel dev` running, send “Hello” on the home page. Open a hobby and send “I remember my first sketch”, then “Please suggest a two-minute step.” Accept the suggested action and check **Memories** or **Goals & Steps**. A successful live call returns HTTP 200 from `/api/chat`.
- **Fallback and safety:** Run plain Vite, open a hobby, and choose **I have 5 minutes** to exercise the offline reply. The test phrase “envie de mourir” produces the fixed support response without a network request. The chat tests also cover failed requests, invalid replies, and the session cap.
- **Keyboard and motion:** Tab to El, open the panel, tab through its controls, then press Escape and check that focus returns to El. Toggle **Motion** and **Music**, reload, and check that the settings persist.

## Repository guide

| Path | Contents |
| --- | --- |
| `nocturne/src/components/Library/` | Main menu, hobby creation, archive navigation, and character scene |
| `nocturne/src/components/FolderDetails/` | Goals, steps, timer, ledger, journal, and shrine |
| `nocturne/src/components/Room/` and `nocturne/src/systems/` | Room styling, ambience, and interface sounds |
| `nocturne/src/data/` | Folder types, progress calculations, storage, migration, and backup |
| `nocturne/src/chat/` | Chat panel, context builder, crisis checks, client, and scripted replies |
| `nocturne/api/chat.ts` and `nocturne/server/chat.ts` | Vercel handler, validation, system prompt, and request limits |
| `nocturne/public/` and `nocturne/src/assets/` | Runtime character media, audio, and bundled font |
| `nocturne/characters/` and `nocturne/tests/` | Character motion fixtures and automated tests |
| `nocturne/.kiro/` | Project specifications, steering notes, and hooks |

The frontend uses React, TypeScript, and Vite. Tests use Node’s built-in test runner; the skeleton motion test also uses Three.js. Design and acceptance requirements are recorded in the [hobby archive specification](nocturne/.kiro/specs/hobby-archive/requirements.md).
##Test it now live demo !
https://malakazz18.github.io/apsychos/.

## License and assets

The application code is released under the [MIT License](LICENSE). Asset rights are tracked separately. The bundled typeface’s original license still needs confirmation, and users retain ownership of their personal journal media. See the [asset provenance notes](ASSETS.md).
