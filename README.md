# Vercel Chat API

A minimal serverless API that proxies requests to OpenAI's `gpt-4o-mini` model.

---

## Folder Structure

```
vercel-chat-api/
├── api/
│   └── chat.js          ← Serverless function (the only endpoint)
├── .env.example         ← Template for local env vars
├── .gitignore
├── package.json
├── vercel.json          ← Vercel config (runtime + timeout)
└── README.md
```

---

## Endpoint

### `POST /api/chat`

**Request body:**
```json
{
  "messages": [
    { "role": "user", "content": "Hello, how are you?" }
  ]
}
```

**Success response (200):**
```json
{
  "reply": "I'm doing well, thank you for asking!",
  "usage": {
    "prompt_tokens": 12,
    "completion_tokens": 10,
    "total_tokens": 22
  },
  "model": "gpt-4o-mini-2024-07-18"
}
```

**Error response (400/500):**
```json
{
  "error": "Description of what went wrong."
}
```

---

## Local Development

```bash
# 1. Clone / download the project
cd vercel-chat-api

# 2. Install Vercel CLI
npm install

# 3. Set up your API key
cp .env.example .env.local
# Edit .env.local — paste your real OpenAI key

# 4. Run locally
npm run dev
# → API available at http://localhost:3000/api/chat
```

Test with curl:
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages": [{"role": "user", "content": "Say hello!"}]}'
```

---

## Deploy to Vercel

### Option A — Vercel CLI (fastest)
```bash
npm install -g vercel
vercel login
vercel --prod
```

During deploy, Vercel will ask to link/create a project. After that:
```bash
vercel env add OPENAI_API_KEY
# Paste your key when prompted → select: Production, Preview, Development
```

### Option B — Vercel Dashboard (no CLI)
1. Push this folder to a GitHub repo
2. Go to vercel.com → New Project → Import your repo
3. No build settings needed — Vercel auto-detects the `api/` folder
4. Settings → Environment Variables → Add `OPENAI_API_KEY`
5. Redeploy — done ✅

---

## Adding a System Prompt (Optional)

To give the AI a default personality (e.g., Grace the therapist),
prepend a system message in `api/chat.js`:

```js
const systemMessage = {
  role: "system",
  content: "You are Grace, a warm and empathetic AI healing companion...",
};

body: JSON.stringify({
  model: "gpt-4o-mini",
  messages: [systemMessage, ...messages],   // ← inject here
  ...
})
```
