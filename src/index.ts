import express from "express";
import { mintTokens, burnTokens, sendNativeTokens } from "./mintToken";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json());

app.post("/helius", async (req, res) => {
  try {
    const transfers = req.body.nativeTransfers || [];

    const incoming = transfers.find(
      (t: any) => t.toUserAccount === process.env.VAULT_ADDRESS
    );

    if (!incoming) {
      return res.status(200).send("No vault transfer");
    }

    await mintTokens(
      incoming.fromUserAccount,
      incoming.amount
    );

    res.send("Mint successful");
  } catch (err) {
    console.error(err);
    res.status(500).send("Webhook error");
  }
});

app.listen(3000, () => {
  console.log("Server running on 3000");
});
