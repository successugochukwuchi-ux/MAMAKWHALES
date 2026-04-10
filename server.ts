import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import crypto from "crypto";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // OPay Checkout API
  app.post("/api/checkout/opay", async (req, res) => {
    const { amount, reference, customerName, customerEmail, items } = req.body;

    const OPAY_SECRET_KEY = process.env.OPAY_SECRET_KEY;
    const OPAY_PUBLIC_KEY = process.env.OPAY_PUBLIC_KEY;
    const OPAY_MERCHANT_ID = process.env.OPAY_MERCHANT_ID;
    const APP_URL = process.env.APP_URL || `http://localhost:${PORT}`;

    if (!OPAY_SECRET_KEY || !OPAY_PUBLIC_KEY || !OPAY_MERCHANT_ID) {
      return res.status(500).json({ error: "OPay credentials not configured" });
    }

    try {
      // OPay Sandbox URL for Nigeria
      const opayUrl = "https://sandboxapi.opaycheckout.com/api/v1/international/cashier/create";

      const payload = {
        amount: {
          total: Math.round(amount * 100).toString(), // OPay expects minor units (kobo)
          currency: "NGN"
        },
        country: "NG",
        reference: reference,
        returnUrl: `${APP_URL}/order-success?ref=${reference}`,
        callbackUrl: `${APP_URL}/api/opay-callback`,
        cancelUrl: `${APP_URL}/cart`,
        subject: "KitchenWhales Order",
        body: `Payment for order ${reference}`,
        expireAt: 30,
        merchantId: OPAY_MERCHANT_ID,
        userInfo: {
          userEmail: customerEmail,
          userName: customerName,
          userId: customerEmail // Using email as a fallback ID
        },
        productList: items.map((item: any) => ({
          productId: item.id,
          name: item.name,
          description: item.name,
          price: Math.round(item.price * 100).toString(),
          quantity: item.quantity.toString()
        }))
      };

      const response = await fetch(opayUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPAY_PUBLIC_KEY}`,
          "MerchantID": OPAY_MERCHANT_ID
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("OPay HTTP Error:", response.status, errorText);
        return res.status(response.status).json({ error: `OPay API returned ${response.status}: ${errorText}` });
      }

      const data = await response.json();

      if (data.code === "00000") {
        res.json({ checkoutUrl: data.data.cashierUrl });
      } else {
        console.error("OPay Error:", data);
        res.status(400).json({ error: data.message || "OPay initialization failed" });
      }
    } catch (error) {
      console.error("Checkout Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // OPay Callback (Webhook)
  app.post("/api/opay-callback", (req, res) => {
    console.log("OPay Callback Received:", req.body);
    // Here you would verify the signature and update the order status in Firestore
    // For now, we just acknowledge receipt
    res.json({ code: "00000", message: "SUCCESS" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
