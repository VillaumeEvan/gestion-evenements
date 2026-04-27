import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import db from "./db.js";
import swaggerUi from "swagger-ui-express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/user.js";
import channelRoutes from "./routes/channel.js";
import projectRoutes from "./routes/project.js";
import taskRoutes from "./routes/tasks.js";
import roleRequestRoutes from "./routes/roleRequests.js";
import roleRoutes from "./routes/role.js";
import activityRoutes from "./routes/activity.js";
import guestRegistrationRoutes from "./routes/guestRegistration.js";
import organizerSessionRoutes from "./routes/organizerSession.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerDocument = JSON.parse(
  fs.readFileSync(path.join(__dirname, "swagger-output.json"), "utf8")
);


dotenv.config();
const app = express();
app.disable("x-powered-by");

// CORS middleware
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "http://localhost:3000");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Credentials", "true");
  
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/channel", channelRoutes);
app.use("/api/project", projectRoutes);
app.use("/", taskRoutes);
app.use("/", roleRequestRoutes);
app.use("/", roleRoutes);
app.use("/", guestRegistrationRoutes);
app.use("/", activityRoutes);
app.use("/", organizerSessionRoutes);
// Serve Swagger UI for documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));


app.get("/api/test-db", async (req, res) => {
  try {
    const data = await db.manyOrNone('SELECT * FROM "user";');
    res.json({ message: "Connexion réussie !", nb_utilisateurs: data.length, data });
  } catch (error) {
    console.error("Erreur DB:", error);
    res.status(500).json({ error: "Impossible de contacter la base de données", details: error.message });
  }
});

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "backend", time: new Date().toISOString() });
});




const port = Number(process.env.PORT || 8081); 
const host = process.env.HOST || "0.0.0.0";

app.listen(port, host, () => {
  console.log(`Backend running on http://${host}:${port}`);
});
