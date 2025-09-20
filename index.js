const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(bodyParser.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// 1) Verify webhook (GET)
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// 2) Receive messages (POST)
app.post("/webhook", async (req, res) => {
  try {
    const msg = req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (msg && msg.type === "text") {
      const from = msg.from; // customer number (E.164)
      const text = (msg.text?.body || "").trim();

      const reply = await askOpenAI(text);
      await sendWhatsAppText(from, reply);
    }
    res.sendStatus(200);
  } catch (e) {
    console.error("Webhook error:", e?.response?.data || e.message);
    res.sendStatus(200);
  }
});

// 3) OpenAI call
async function askOpenAI(userText) {
  const systemPrompt = `You are the booking assistant for Oriental Chalet in Jordan.
- Reply in Arabic unless the user uses English.
- Never confirm bookings yourself; offer "احجز الآن" or "التواصل مع موظف".
- If availability is asked: collect check-in/out dates and guests.
- Check-in 3:00 PM, Check-out 12:00 PM (edit as needed).`;

  try {
    const r = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userText }
        ],
        temperature: 0.3
      },
      { headers: { Authorization: `Bearer ${OPENAI_API_KEY}` } }
    );
    const content = r.data?.choices?.[0]?.message?.content || "أهلاً بك 👋";
    return content.slice(0, 4000);
  } catch (err) {
    console.error("OpenAI error:", err?.response?.data || err.message);
    return "عذراً، حدث خطأ مؤقت. حاول مجدداً 🙏";
  }
}

// 4) Send WhatsApp text via Cloud API
async function sendWhatsAppText(to, text) {
  const url = `https://graph.facebook.com/v20.0/${PHONE_NUMBER_ID}/messages`;
  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body: text }
  };
  await axios.post(url, payload, {
    headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}` }
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port", PORT));
