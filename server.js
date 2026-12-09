import express from "express";
import "dotenv/config";

const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "";
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN || "";
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID || "";
const HOST_PHONE = process.env.HOST_PHONE || "";
const GRAPH_API_VERSION = process.env.GRAPH_API_VERSION || "v23.0";

const replies = {
  menu: "Welcome to Terrace Breeze Stay, Tiruvannamalai.\n\nReply with a code:\nROOMS – room details\nAMENITIES – facilities\nLOCATION – address and directions\nTIMING – check-in/check-out\nBOOK – booking request\nRULES – house rules\nHUMAN – speak to the host",
  rooms: "Terrace Breeze Stay has 2 bedrooms, 2 beds and a private attached bathroom. The rooms are air-conditioned and include hot water. For a booking request, reply BOOK.",
  amenities: "Facilities: air-conditioned rooms, private attached bathroom, hot water, open terrace with Arunachala Mountain views, and designated parking. Local guidance and auto assistance can be arranged on request.",
  location: "Terrace Breeze Stay\n709/2A Vettavalam Road, opposite Saraswathi Vikas School / Blue Star Swimming Pool, Mathiyazhagan, Tiruvannamalai, Tamil Nadu 606601.\nMap: https://maps.google.com/?q=709%2F2A+Vettavalam+Road+Tiruvannamalai+606601\nConvenient for Arunachaleswarar Temple and Girivalam Road.",
  timing: "Check-in: 12:00 PM. Check-out: 11:00 AM. Flexible check-in, early check-in and late checkout are subject to availability; additional charges may apply.",
  book: "BOOKING REQUEST\nPlease send: Name; check-in date; check-out date; number of adults; number of children; rooms required; expected arrival time.\nThe host will check availability and confirm. This message is a request only, not a confirmed reservation or payment.",
  rules: "HOUSE RULES\n• Only registered guests may stay overnight.\n• Visitors are allowed only for a few hours; overnight visitors must be added to the reservation and approved by the host.\n• Additional guests must be declared and paid for.\n• Keep noise low and respect neighbours.\n• Follow check-in/check-out timings and host instructions for terrace and parking.",
  human: "Your message will be forwarded to the host. Please include your name and question. The host will respond as soon as possible."
};

function intent(input = "") {
  const t = input.toLowerCase();
  if (/\b(book|booking|reserve|reservation|availability|vacant)\b/.test(t)) return "book";
  if (/\b(human|host|owner|call|person|agent)\b/.test(t)) return "human";
  if (/\b(rule|visitor|visitors|policy)\b/.test(t)) return "rules";
  if (/\b(check.?in|check.?out|timing|time)\b/.test(t)) return "timing";
  if (/\b(location|address|map|direction|reach|temple)\b/.test(t)) return "location";
  if (/\b(amenit|facility|facilities|parking|terrace|mountain|ac|hot water)\b/.test(t)) return "amenities";
  if (/\b(room|rooms|bedroom|beds|capacity)\b/.test(t)) return "rooms";
  return "menu";
}

async function sendText(to, body) {
  if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID) {
    console.warn("WhatsApp credentials not configured; inbound message was not replied to.");
    return;
  }
  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${PHONE_NUMBER_ID}/messages`;
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "text", text: { preview_url: true, body } })
  });
  if (!response.ok) console.error("WhatsApp API error:", response.status, await response.text());
}

async function alertHost(from, message) {
  if (HOST_PHONE) await sendText(HOST_PHONE, `Terrace Breeze enquiry\nGuest WhatsApp: ${from}\nMessage: ${message}`);
}

app.get("/", (_req, res) => res.status(200).json({
  service: "Terrace Breeze Stay WhatsApp Agent",
  status: "online",
  whatsappConfigured: Boolean(WHATSAPP_TOKEN && PHONE_NUMBER_ID),
  webhook: "/webhook"
}));

app.get("/webhook", (req, res) => {
  if (req.query["hub.mode"] === "subscribe" && req.query["hub.verify_token"] === VERIFY_TOKEN && VERIFY_TOKEN) {
    return res.status(200).send(req.query["hub.challenge"]);
  }
  return res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
  res.sendStatus(200);
  try {
    for (const entry of req.body?.entry ?? []) {
      for (const change of entry.changes ?? []) {
        for (const msg of change.value?.messages ?? []) {
          if (msg.type !== "text") continue;
          const from = msg.from;
          const body = msg.text?.body ?? "";
          const key = intent(body);
          if (key === "book" || key === "human") await alertHost(from, body);
          await sendText(from, replies[key]);
        }
      }
    }
  } catch (error) {
    console.error("Webhook handler failed:", error);
  }
});

app.listen(PORT, "0.0.0.0", () => console.log(`Terrace Breeze agent listening on ${PORT}`));
