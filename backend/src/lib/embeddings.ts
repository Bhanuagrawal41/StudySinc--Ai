const DIMS = 768;

type TaskType = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he',
  'in', 'is', 'it', 'its', 'of', 'on', 'or', 'that', 'the', 'to', 'was', 'were',
  'will', 'with', 'what', 'when', 'where', 'which', 'who', 'why', 'how', 'does',
  'do', 'did', 'can', 'could', 'would', 'should', 'this', 'these', 'those',
]);

function fnv1a(str: string, seed = 2166136261): number {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function vectorize(text: string): number[] {
  const vec = new Array<number>(DIMS).fill(0);
  const tokens = tokenize(text);
  const counts = new Map<string, number>();

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    counts.set(tok, (counts.get(tok) || 0) + 1);
    if (i + 1 < tokens.length) {
      const bigram = `${tok}_${tokens[i + 1]}`;
      counts.set(bigram, (counts.get(bigram) || 0) + 1.5);
    }
  }

  for (const [term, tf] of counts.entries()) {
    const idx = fnv1a(term) % DIMS;
    const sign = (fnv1a(term, 97) & 1) === 0 ? 1 : -1;
    vec[idx] += sign * (1 + Math.log(tf));
  }

  let norm = 0;
  for (let i = 0; i < DIMS; i++) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < DIMS; i++) vec[i] /= norm;

  return vec;
}

/**
 * Computes local 768-dimension L2-normalized feature-hashed embeddings
 * (unigrams + bigrams) so RAG retrieval works without any external embedding API.
 */
export async function embed(texts: string[], _taskType: TaskType): Promise<number[][]> {
  return texts.map((text) => vectorize(text));
}
