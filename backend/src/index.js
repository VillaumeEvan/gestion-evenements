import express from "express";

const app = express();

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "backend", time: new Date().toISOString() });
});

const port = Number(process.env.PORT || 8081); 
const host = process.env.HOST || "0.0.0.0";

app.listen(port, host, () => {
  console.log(`Backend running on http://${host}:${port}`);
});