# Oriental WhatsApp Bot (Render-ready)

A minimal Node.js server that connects **WhatsApp Cloud API (Meta)** to **OpenAI** for an AI booking assistant for **Oriental Chalet**.

## Files
- `index.js` – Express server with webhook verify + receive + reply logic
- `package.json` – dependencies and start script
- `.env.example` – example of required environment variables
- `.gitignore` – ignore sensitive/local files

## Local Run
```bash
npm install
# create a .env with your real secrets (see .env.example)
node index.js
```

## Deploy on Render
1. Push these files to a GitHub repo (e.g., `oriental-whatsapp-bot`).
2. In Render: **New → Web Service** → connect the repo.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Add Environment Variables from `.env.example` (use real values):
   - `VERIFY_TOKEN` – the token you'll also enter in Meta → Webhook verify
   - `WHATSAPP_TOKEN` – your permanent WhatsApp access token
   - `PHONE_NUMBER_ID` – your WhatsApp Phone Number ID
   - `OPENAI_API_KEY` – your OpenAI key
6. Wait for deploy. You’ll get a URL like `https://your-app.onrender.com`.
7. Use `https://your-app.onrender.com/webhook` in Meta → WhatsApp → Configuration.
8. Subscribe to **messages** field.

## Notes
- Ensure your app replies to the `hub.challenge` on GET `/webhook` (already handled).
- Your server must listen on `process.env.PORT` (already handled).
- To change the bot's behavior, edit the `systemPrompt` in `index.js`.
