require("dotenv").config();
import { express } from "express";
import { multer } from "multer";
import { initDb } from "./db";
import { ingestDocument } from "./ingest";
import { queryDocuments } from "./query";

const app = express();

const upload = multer({ storage: multer.memoryStorage() });

app.use(express.json());

app.post("/ingest", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No File uploaded" });
  }

  if (!req.file.mimetype.includes("pdf")) {
    return res.status(400).json({ error: "Only pdf files are supported" });
  }

  try {
    const count = await ingestDocument(req.file.buffer, req.file.originalname);
    res.json({
      message: `Ingested ${count} chunks from "${req.file.originalname}"`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Ingestion failed", deatil: error.message });
  }
});

app.post("/chat", async (req, res) => {
  const { question } = req.body;

  if (!question || typeof question !== "string") {
    return res.status(400).json({ error: "question is required" });
  }

  try {
    const result = await queryDocuments(question);
    res.json(result);
  } catch (error) {
    console.error(err);
    res.status(500).json({ error: "Query Failed", detail: err.message });
  }
});

const PORT = process.env.PORT || 3000;

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`RAG chatbot running on port ${PORT}`);
  });
});
