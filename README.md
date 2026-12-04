# AgriScan AI

AgriScan AI helps farmers and home gardeners check plant health from a photo, see simple organic and chemical care steps, read growing guides, and browse plant disease & pest advice in English and Hindi.

> **Note:** This is guidance, not a final diagnosis. For severe problems, ask your local agriculture officer. Care and disease guides are marked **"AI-generated, not reviewed by an expert."**

---

## Quick Start (Beginner Setup)

### 1. Install dependencies
Make sure **Node.js 20+** is installed, then run:
```bash
npm install
```

### 2. Get your free Google Gemini API key
1. Open [Google AI Studio](https://aistudio.google.com/apikey) and sign in with your Google account.
2. Click **Create API key** and copy the key.
3. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env.local`)*
4. Paste your key into `.env.local`:
   ```env
   GEMINI_API_KEY=your-actual-key-here
   GEMINI_MODEL=gemini-3.8-flash
   ```
   **Never share `.env.local` or commit it to Git.** Your API key stays strictly on the server.

### 3. Find which Gemini models your API key can use & change `GEMINI_MODEL`
Different accounts or regions may have access to different Gemini model IDs. To list every model your key supports:

- **Using curl (macOS / Linux / Git Bash):**
  ```bash
  curl "https://generativelanguage.googleapis.com/v1beta/models?key=YOUR_GEMINI_API_KEY"
  ```
- **Using PowerShell (Windows):**
  ```powershell
  (Invoke-RestMethod "https://generativelanguage.googleapis.com/v1beta/models?key=YOUR_GEMINI_API_KEY").models | Select-Object name, displayName, supportedGenerationMethods
  ```
- **Using Node.js (`@google/genai` already installed):**
  ```bash
  node -e "import('@google/genai').then(async ({GoogleGenAI}) => { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); for await (const m of await ai.models.list()) console.log(m.name); })"
  ```

Look for models that support `generateContent` and vision (such as `gemini-3.8-flash`, `gemini-flash-latest`, or `gemini-2.5-flash`). To switch models:
1. Open `.env.local`.
2. Change `GEMINI_MODEL=gemini-3.8-flash` to the model ID you want (without the `models/` prefix).
3. Restart your dev/production server so the new value loads.

### 4. Run locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

For a production build locally:
```bash
npm run build
npm run start
```

---

## Deploying to Vercel
1. Push your repository to GitHub (`.env.local` is gitignored automatically).
2. Import the project in [Vercel](https://vercel.com/new).
3. Under **Environment Variables**, add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`).
4. Click **Deploy**.

---

## Adding More Languages (Tamil, Telugu, Marathi, Bengali, etc.)
AgriScan AI discovers languages automatically from the `messages/` folder:
1. Copy `messages/en.json` to `messages/ta.json` (or `te.json`, `mr.json`, `bn.json`).
2. Update `_meta` at the top (`"code": "ta"`, `"nativeName": "தமிழ்"`, `"englishName": "Tamil"`) and translate the text values.
3. Restart/redeploy — the header language switcher and AI responses will include the new language automatically.
