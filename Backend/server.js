require("dotenv").config();

const express = require("express");
const cors = require("cors");
const stripe = require("stripe")(process.env.STRIPE_LIVE_KEY);

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

app.post("/create-payment-intent", async (req, res) => {
  try {
    let { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Monto inválido" });
    }

    // convertir a centavos
    amount = Math.round(amount * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "mxn",
      automatic_payment_methods: { enabled: true },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
    });

  } catch (error) {
    console.error("ERROR:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get("/", (req, res) => {
  res.send("Servidor en vivo 🚀");
});

const PORT = process.env.PORT || 4242;

app.listen(PORT, () => {
  console.log("Servidor en vivo ");
});