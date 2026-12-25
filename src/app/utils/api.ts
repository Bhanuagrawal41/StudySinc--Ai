const BASE = '/api';

export interface AuthUser {
  id: string;
  email: string;
}

async function readJson(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export async function signup(email: string, password: string): Promise<{ user: AuthUser }> {
  const res = await fetch(`${BASE}/auth/signup`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return readJson(res);
}

export async function login(email: string, password: string): Promise<{ user: AuthUser }> {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return readJson(res);
}

export async function logout(): Promise<void> {
  const res = await fetch(`${BASE}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  await readJson(res);
}

export async function getMe(): Promise<{ user: AuthUser }> {
  const res = await fetch(`${BASE}/auth/me`, {
    credentials: 'include',
  });
  return readJson(res);
}

export async function parsePdf(file: File): Promise<{ text: string; source: string }> {
  const res = await fetch(`${BASE}/generate-plan/parse-pdf?name=${encodeURIComponent(file.name)}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/pdf' },
    body: file,
  });
  return readJson(res);
}

export async function generatePlan(data: {
  subject: string;
  days: string;
  hours: string;
  level: string;
  syllabus: string;
  notesText?: string;
}) {
  const res = await fetch(`${BASE}/generate-plan`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return readJson(res);
}

export async function getPlans() {
  const res = await fetch(`${BASE}/plans`, { credentials: 'include' });
  const plans = await readJson(res);
  return plans.map((p: any) => ({ ...p, id: p._id }));
}

export async function getPlan(id: string) {
  const res = await fetch(`${BASE}/plans/${id}`, { credentials: 'include' });
  return readJson(res);
}

export async function deletePlan(id: string) {
  const res = await fetch(`${BASE}/plans/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  return readJson(res);
}

export async function getDayPlan(planId: string, dayNumber: string) {
  const res = await fetch(`${BASE}/plans/${planId}/day/${dayNumber}`, {
    credentials: 'include',
  });
  return readJson(res);
}

export async function getDayExplanation(planId: string, dayNumber: string) {
  const res = await fetch(`${BASE}/plans/${planId}/day/${dayNumber}/explain`, {
    method: 'POST',
    credentials: 'include',
  });
  return readJson(res);
}

export async function uploadNotes(planId: string, file: File): Promise<{ source: string; chunks: number }> {
  const isPdf = file.name.toLowerCase().endsWith('.pdf');
  const url = `${BASE}/plans/${planId}/notes?name=${encodeURIComponent(file.name)}`;
  const res = await fetch(url, {
    method: 'POST',
    credentials: 'include',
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
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  return readJson(res);
}
