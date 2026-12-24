# StudySync: RAG and TypeScript

## Apply
Run from the repo root:

    git checkout -b rag-typescript
    git apply --ignore-whitespace studysync-rag.patch
    cd backend && npm install

## Configure (backend/.env)
    MONGO_URI=...
    GROQ_API_KEY=...
    GEMINI_API_KEY=...   # new key from Google AI Studio, used for embeddings

## Run
    cd backend && npm run dev      # API on :3001
    npm run dev                    # frontend, from the repo root

Open a plan, upload a PDF, TXT or MD file of notes, then ask a question.

## Deploy (backend)
- Build command: npm install --include=dev && npm run build
- Start command: npm start
- Add GEMINI_API_KEY to the environment variables.

## How it works (learn this for interviews)
1. Upload: text is extracted and cut into ~1000-character chunks with 150 overlap,
   so an idea on a boundary is not lost (src/lib/chunk.ts).
2. Embed: each chunk becomes a 768-number vector with gemini-embedding-001 (src/lib/embeddings.ts).
3. Store: chunks and vectors go to MongoDB, tagged with the plan id.
4. Retrieve: the question is embedded and compared with each chunk by cosine similarity;
   the top 4 are kept (src/lib/rag.ts).
5. Generate: Groq answers using only those chunks and cites them. Day explanations use them too.

## Decisions to defend
- Similarity is computed in Node, not a vector database: each plan is capped at 200 chunks, so this is
  simple and fast enough. For much larger data, use MongoDB Atlas Vector Search.
- Low temperature (0.2) and "only from the notes" reduce made-up answers, but do not prevent them.
- The prompt tells the model to ignore instructions inside notes (prompt injection), which is not a guarantee.

## Known limits
- No login: anyone with a plan id can query its notes, and the plan list is public. Do not upload private files.
- Scanned (image-only) PDFs have no text to extract.
