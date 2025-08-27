const express = require('express');
const axios = require('axios');
const cron = require('node-cron');
require('dotenv').config();

const app = express();
const PORT = 8000;

async function triggerSmsApi() {
  try {
    const payload = {
      api_key: process.env.VONAGE_API_KEY,
      api_secret: process.env.VONAGE_API_SECRET,
      to: process.env.SMS_TO,
      from: process.env.SMS_FROM || 'VonageTest',
      text: process.env.SMS_TEXT || 'Hello! This is a test SMS.'
    };

    if (!payload.api_key || !payload.api_secret) {
      console.warn('Missing VONAGE_API_KEY or VONAGE_API_SECRET environment variables. Skipping SMS send.');
      return;
    }

    const response = await axios.post('https://rest.nexmo.com/sms/json', payload, {
      headers: { 'Content-Type': 'application/json' }
    });
  console.log('SMS sent:', JSON.stringify(response.data));
  } catch (error) {
    const errData = error.response ? error.response.data : error.message;
  console.error('Error sending SMS:', errData);
  }
}

triggerSmsApi();

// cron.schedule('0 * * * *', () => {
//   triggerSmsApi();
// });


const intervalMs = parseInt(process.env.SMS_INTERVAL_MS);

setInterval(() => {
  triggerSmsApi();
}, intervalMs);

app.get('/', (req, res) => {
  res.json({
    message: 'SMS API trigger server is running',
    schedule: `Every ${intervalMs} ms via setInterval`,
    envConfigured: !!process.env.VONAGE_API_KEY && !!process.env.VONAGE_API_SECRET
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
