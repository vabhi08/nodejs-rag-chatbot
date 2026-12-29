# nodejs-rag-chatbot

A RAG (Retrieval-Augmented Generation) chatbot that answers questions about your PDF documents. Built with Node.js, Google Gemini (embeddings), Groq (generation), and pgvector.

Built for the freeCodeCamp tutorial: [How to Build a RAG Chatbot for Your Docs with Node.js, Google Gemini, and pgvector](https://www.freecodecamp.org/news/)

## Table of Contents

- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [API Usage](#api-usage)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Switching to OpenAI](#switching-to-openai)
- [License](#license)

## How It Works

1. Upload a PDF via `POST /ingest` — the app extracts text, splits it into chunks, generates vector embeddings using Gemini, and stores them in Postgres
2. Ask a question via `POST /chat` — the app embeds your question, finds the most similar chunks using cosine similarity, and returns a Groq-generated answer grounded in your document

## Tech Stack

- **Node.js + Express** — REST API
- **Google Gemini free API** — `gemini-embedding-001` for embeddings (3,072 dimensions)
- **Groq free API** — `llama-3.1-8b-instant` for text generation
- **PostgreSQL + pgvector** — vector storage and similarity search
- **Docker** — runs Postgres locally with no setup

Gemini handles embeddings. Groq handles generation. Both are free with no credit card required.

## Prerequisites

- Node.js 20+
- Docker and Docker Compose
- A free Gemini API key from [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
- A free Groq API key from [console.groq.com](https://console.groq.com)

## Getting Started

**1. Clone the repo:**

```bash
git clone https://github.com/ziaongit/nodejs-rag-chatbot.git
cd nodejs-rag-chatbot
```

**2. Install dependencies:**

```bash
npm install
```

**3. Set up environment variables:**

```bash
cp .env.example .env
```

Edit `.env`:

```
GEMINI_API_KEY=AIzaSy...       ← from aistudio.google.com/app/apikey
GROQ_API_KEY=gsk_...           ← from console.groq.com
POSTGRES_USER=rag_user
POSTGRES_PASSWORD=change_me
POSTGRES_DB=rag_db
DATABASE_URL=postgresql://rag_user:change_me@localhost:5432/rag_db
PORT=3000
```

Make sure `POSTGRES_PASSWORD` and the password in `DATABASE_URL` match exactly.

**4. Start Postgres:**

```bash
docker compose up -d
```

**5. Start the server:**

```bash
npm run dev
```

You should see:
```
Database ready
RAG chatbot running on port 3000
```

## API Usage

### Upload a PDF

```bash
# Linux / macOS
curl -X POST http://localhost:3000/ingest -F "file=@your-document.pdf"

# Windows PowerShell
curl.exe -X POST http://localhost:3000/ingest -F "file=@your-document.pdf"
```

Response:

```json
{ "message": "Ingested 142 chunks from \"your-document.pdf\"" }
```

### Ask a Question

```bash
# Linux / macOS
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{ "question": "How do I handle errors in async functions?" }'

# Windows PowerShell
curl.exe -X POST http://localhost:3000/chat -H "Content-Type: application/json" -d "{\"question\": \"How do I handle errors in async functions?\"}"
```

Response:

```json
{
  "answer": "Always use try/catch blocks inside async functions...",
  "sources": ["your-document.pdf"],
  "topSimilarity": "0.691"
}
```

## Project Structure

```
nodejs-rag-chatbot/
├── src/
│   ├── index.js        ← Express app entry point
│   ├── db.js           ← Postgres connection and schema setup
│   ├── embeddings.js   ← Gemini embedding + Groq generation
│   ├── ingest.js       ← PDF ingestion pipeline
│   └── query.js        ← RAG query pipeline
├── docker-compose.yml
├── .env.example
└── package.json
```

## Troubleshooting

**Port 5432 already in use**

Another Postgres instance is already running. Change the host port in `docker-compose.yml`:

```yaml
ports:
  - "5433:5432"
```

Then update `DATABASE_URL` in `.env` to use port `5433`.

**Password authentication failed for user "rag_user"**

The password in `POSTGRES_PASSWORD` doesn't match the password inside `DATABASE_URL`. Open `.env` and make sure both use the exact same value. Then reset the volume:

```bash
docker compose down -v
docker compose up -d
```

The `-v` flag deletes the data volume so Postgres reinitializes with the correct credentials.

**Gemini model not found (404)**

The model name `text-embedding-004` has been replaced. Use `gemini-embedding-001` as shown in this repo. Run `node list-models.js` to see all available models on your API key.

**Gemini generation quota exceeded (limit: 0)**

Gemini's free generation API is not available in all regions. Switch to Groq as shown in this repo — it works everywhere and is free.

**EADDRINUSE: address already in use**

Another process is on your port. Change `PORT` in `.env` to any free port (`3001`, `3002`, etc).

**nodemon not picking up .env changes**

nodemon only watches `.js` files. After editing `.env`, type `rs` and press Enter in the server terminal to force a restart.

**curl not working on Windows PowerShell**

PowerShell's `curl` is an alias for `Invoke-WebRequest`. Use `curl.exe` instead to call the real curl binary.

## Switching to OpenAI

Replace `src/embeddings.js` with the OpenAI version from the tutorial and change `VECTOR(3072)` to `VECTOR(1536)` in `src/db.js`. Run `docker compose down -v && docker compose up -d` to recreate the table with the new dimensions.

## License

MIT
