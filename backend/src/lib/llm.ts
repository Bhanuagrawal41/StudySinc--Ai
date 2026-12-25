import Groq from 'groq-sdk';

const MODEL = 'openai/gpt-oss-120b';

export async function chatJSON<T>(prompt: string, temperature: number): Promise<T> {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
    temperature,
    max_tokens: 1500,
    response_format: { type: 'json_object' },
  });
  const raw = completion.choices[0]?.message?.content ?? '';
  return JSON.parse(raw.replace(/```(json)?\n?/g, '').trim()) as T;
}
