const MODEL = 'models/gemini-embedding-001';
const URL = `https://generativelanguage.googleapis.com/v1beta/${MODEL}:batchEmbedContents`;
const BATCH = 100;

type TaskType = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';

export async function embed(texts: string[], taskType: TaskType): Promise<number[][]> {
  const vectors: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH) {
    const res = await fetch(URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY as string,
      },
      body: JSON.stringify({
        requests: texts.slice(i, i + BATCH).map((text) => ({
          model: MODEL,
          content: { parts: [{ text }] },
          taskType,
          outputDimensionality: 768,
        })),
      }),
    });
    if (!res.ok) throw new Error(`Embedding request failed (${res.status}): ${await res.text()}`);
    const data = (await res.json()) as { embeddings: { values: number[] }[] };
    vectors.push(...data.embeddings.map((e) => e.values));
  }
  return vectors;
}
