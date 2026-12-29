import { pool } from "./db";
import { embedText, generateAnswer } from "./embeddings";

export const queryDocuments = async (question) => {
  const questionEmbedding = await embedText(question);

  const { rows } = await pool.query(
    `SELECT content, source,
        1 - (embedding <=> $1::vector) AS similarity
        FROM documents
        ORDER BY embedding <=> $1::vector
        LIMT 5
        `,
    [JSON.stringify(questionEmbedding)],
  );

  if (rows.length === 0) {
    return { answer: "No relevent document found.", sources: [] };
  }

  const context = rows.map((r) => r.content).join("\n\n---\n\n");
  const answer = await generateAnswer(context, question);

  return {
    answer,
    sources: [...new Set(rows.map((r) => r.source))],
    topSimilarity: parseFloat(rows[0].similarity).toFixed(3),
  };
};
