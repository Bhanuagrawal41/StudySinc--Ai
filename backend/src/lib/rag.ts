import Chunk from '../models/chunk';
import { embed } from './embeddings';

export function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

// Return the k chunks of this plan's notes that are closest in meaning to the query.
export async function retrieve(planId: string, query: string, k = 4) {
  const chunks = await Chunk.find({ planId }).lean();
  if (chunks.length === 0) return [];

  const [queryVector] = await embed([query], 'RETRIEVAL_QUERY');
  return chunks
    .map((c) => ({ source: c.source, text: c.text, score: cosine(queryVector, c.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

export function toContext(chunks: { source: string; text: string }[]): string {
  return chunks.map((c, i) => `[${i + 1}] (${c.source})\n${c.text}`).join('\n\n');
}
