import mongoose from 'mongoose';
import Chunk from '../models/chunk';
import { embed } from './embeddings';

export interface RetrievedChunk {
  source: string;
  text: string;
  score: number;
}

function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

// Return the k chunks of this plan's notes closest to the query via MongoDB Atlas Vector Search.
export async function retrieve(planId: string, query: string, k = 4): Promise<RetrievedChunk[]> {
  if (!mongoose.isValidObjectId(planId)) return [];

  const [queryVector] = await embed([query], 'RETRIEVAL_QUERY');

  const results = await Chunk.aggregate<RetrievedChunk>([
    {
      $vectorSearch: {
        index: 'vector_index',
        path: 'embedding',
        queryVector,
        numCandidates: 40,
        limit: k,
        filter: { planId: new mongoose.Types.ObjectId(planId) },
      },
    },
    {
      $project: {
        _id: 0,
        source: 1,
        text: 1,
        score: { $meta: 'vectorSearchScore' },
      },
    },
  ]);

  if (results.length > 0) return results;

  // Fallback for freshly uploaded chunks still being indexed by Atlas Vector Search
  const chunks = await Chunk.find({ planId }).lean();
  if (chunks.length === 0) return [];
  return chunks
    .map((c) => ({ source: c.source, text: c.text, score: cosine(queryVector, c.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

export function toContext(chunks: { source: string; text: string }[]): string {
  return chunks.map((c, i) => `[${i + 1}] (${c.source})\n${c.text}`).join('\n\n');
}
