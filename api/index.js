import express from 'express';
import axios from 'axios';

const app = express();
const PORT = 3000;

const KEY = "86c51e576b9635d27ec9ecd664e5ce46";

app.get('/make_order', async (req, res) => {
  try {
    const country = req.headers['country'];
    const url = "https://juicysms.com/api/makeorder";
    const params = {
      key: KEY,
      serviceId: 8,
      country: country,
    };

    const response = await axios.get(url, { params });
    const text = response.data;
    if (text.startsWith("ORDER_ID")) {
      const match = text.match(/^ORDER_ID_(.+?)_NUMBER_(.+)$/);

      if (match) {
        const order_id = match[1];
        const phone_number = match[2];
        res.json({ order_id, phone_number });
      } else {
        res.status(400).json({ error: "Invalid format" });
      }
    } else {
      res.json({ text });
    }
  }
  catch (error) {
    console.error("Error making order:", error);
    res.status(500).json({ error: "Failed to make order" });
  }
});

app.get("/get_sms", async (req, res) => {
  try {
    const orderId = req.headers['orderId'];
    const url = "https://juicysms.com/api/getsms";
    const params = {
      key: KEY,
      orderId: orderId,
    };

    const response = await axios.get(url, { params });
    const text = response.data;

    if (text.startsWith("SUCCESS")) {
      const match = text.match(/^SUCCESS_(.+)$/s);

      if (match) {
        const sms_content = match[1];
        const codeMatch = sms_content.match(/\b\d{3}-\d{3}\b/);
        const code = codeMatch ? codeMatch[0].replace('-', '') : null;
        if (code) {
          return res.json({ code });
        }
        else {
          return res.status(400).json({ error: "Code not found in SMS" });
        }
      } else {
        res.status(400).json({ error: "Invalid format" });
      }
    } else if (text === "ORDER_EXPIRED") {
      res.status(400).json({ message: "ORDER_EXPIRED" });
    } else if (text === "WAITING") {
      res.status(200).json({ message: "WAITING" });
    } 
  }
  catch (error) {
    console.error("Error getting SMS:", error);
    res.status(500).json({ error: "Failed to get SMS" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});