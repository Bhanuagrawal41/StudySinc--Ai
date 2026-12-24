const API_HOST = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const BASE = `${API_HOST}/api`;

export async function generatePlan(data: {
  subject: string;
  days: string;
  hours: string;
  level: string;
  syllabus: string;
}) {
  const res = await fetch(`${BASE}/generate-plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to generate plan');
  }
  return res.json();
}

export async function getPlans() {
  const res = await fetch(`${BASE}/plans`);
  const plans = await res.json();
  return plans.map((p: any) => ({ ...p, id: p._id }));
}

export async function getPlan(id: string) {
  const res = await fetch(`${BASE}/plans/${id}`);
  return res.json();
}

export async function deletePlan(id: string) {
  await fetch(`${BASE}/plans/${id}`, { method: 'DELETE' });
}

export async function getDayPlan(planId: string, dayNumber: string) {
  const res = await fetch(`${BASE}/plans/${planId}/day/${dayNumber}`);
  if (!res.ok) throw new Error('Failed to fetch day plan');
  return res.json();
}

export async function getDayExplanation(planId: string, dayNumber: string) {
  const res = await fetch(`${BASE}/plans/${planId}/day/${dayNumber}/explain`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to fetch explanation');
  return res.json();
}
async function readJson(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export async function uploadNotes(planId: string, file: File): Promise<{ source: string; chunks: number }> {
  const isPdf = file.name.toLowerCase().endsWith('.pdf');
  const url = `${BASE}/plans/${planId}/notes?name=${encodeURIComponent(file.name)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': isPdf ? 'application/pdf' : 'application/json' },
    body: isPdf ? file : JSON.stringify({ text: await file.text(), source: file.name }),
  });
  return readJson(res);
}

export interface NotesAnswer {
  answer: string;
  sources: { source: string; preview: string }[];
}

export async function askNotes(planId: string, question: string): Promise<NotesAnswer> {
  const res = await fetch(`${BASE}/plans/${planId}/notes/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  return readJson(res);
}
