import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import healthRouter from "./routes/health";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/ping", (_req, res) => res.json({ ok: true }));
app.use("/api", healthRouter);

app.listen(PORT, () => {
  console.log(`Health app backend running on http://localhost:${PORT}`);
  console.log(`AI_PROVIDER=${process.env.AI_PROVIDER || "none"}`);
});
