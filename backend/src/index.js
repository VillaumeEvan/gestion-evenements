import express from "express";

const app = express();

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "backend", time: new Date().toISOString() });
});

const port = Number(process.env.PORT || 8080);
app.listen(port, () => console.log(`Backend running on port ${port}`));