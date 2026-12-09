# Terrace Breeze Stay WhatsApp Agent

Node.js webhook service for Meta WhatsApp Cloud API.

## Setup
Set these Render environment variables:
- VERIFY_TOKEN: random webhook verification secret
- WHATSAPP_TOKEN: Meta WhatsApp Cloud API access token
- PHONE_NUMBER_ID: Meta phone number ID
- HOST_PHONE: host WhatsApp number, international digits without +
- GRAPH_API_VERSION: supported Meta Graph API version (defaults to v23.0)

Then set the Meta webhook callback URL to https://YOUR-RENDER-SERVICE.onrender.com/webhook, verify with VERIFY_TOKEN, and subscribe to messages.

The bot answers ROOM, ROOMS, AMENITIES, LOCATION, TIMING, BOOK, RULES, and HUMAN intents. Booking enquiries are forwarded to HOST_PHONE. It does not check a live calendar or confirm reservations/payments; the host confirms availability.

## Local
npm install
npm start
