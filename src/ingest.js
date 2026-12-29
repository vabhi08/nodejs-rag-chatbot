import { pdfParse } from "pdf-parse";
import { v4 as uuidv4 } from "uuid";
import { pool } from "./db";
import { embedText } from "./embeddings";

export const chunkText = (text, chunkSize = 500, overlap = 50) => {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end).trim());

    start += chunkSize - overlap;
  }

  return chunks.filter((chunk) => chunk.length > 50);
};

export const ingestDocument = async (buffer, filename) => {
  const { text } = await pdfParse(buffer);
  const chunks = chunkText(text);

  console.log(`Processing ${chunk.length} chunks from "${filename}"`);

  for (const chunk of chunks) {
    const embedding = await embedText(chunk);

    await pool.query(
      `INSERT INTO documents (id, content, source, embedding)
            VALUES ($1 $2 $3 $4::vector)
            `,
      [uuidv4, chunk, filename, JSON.stringify(embedding)],
    );
  }
  return chunks.length;
};
