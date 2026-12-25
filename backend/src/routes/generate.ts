import { Router, type Response } from 'express';
import { z } from 'zod';
import Plan from '../models/plan';
import { chatJSON } from '../lib/llm';
import type { PlanData } from '../types';
import { requireAuth, type AuthRequest } from '../middleware/auth';

const router = Router();

const generateSchema = z.object({
  subject: z.string().trim().min(1, 'Subject is required').max(200),
  days: z.coerce.number().int().min(1, 'Days must be at least 1').max(90, 'Days must be at most 90'),
  hours: z.coerce.number().int().min(1, 'Hours must be at least 1').max(24, 'Hours must be at most 24'),
  level: z.string().trim().min(1).max(200).optional().default('Starting from scratch (Crash Course)'),
  syllabus: z.string().trim().min(1, 'Syllabus is required').max(15000),
});

router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Missing or invalid fields' });
  }

  const { subject, days, hours, level, syllabus } = parsed.data;

  const prompt = `
You are an expert study planner for engineering students.

Subject: ${subject}
Days until exam: ${days}
Hours per day: ${hours}
Understanding level: ${level}
Syllabus: ${syllabus}

Respond ONLY with valid JSON, no markdown, no explanation:
{
  "subject": "string",
  "strategy": "2-3 sentence strategy",
  "study_method": "string",
  "priority_topics": ["topic1", "topic2"],
  "day_wise_plan": [
    {
      "day": 1,
      "date": "Today",
      "topics": ["Topic A"],
      "hours": ${hours},
      "tasks": ["Task with time e.g. Review arrays (1.5h)"]
    }
  ],
  "youtube_recs": [
    { "title": "Video title", "channel": "Channel", "duration": "MM:SS" }
  ]
}
Generate exactly ${days} days.
`;

  try {
    const planData = await chatJSON<PlanData>(prompt, 0.7);
    const savedPlan = await Plan.create({
      userId: req.userId,
      subject,
      daysLeft: days,
      hoursPerDay: hours,
      planData,
    });
    return res.json({ id: savedPlan._id, ...planData });
  } catch (err) {
    console.error('Error:', (err as Error).message);
    return res.status(500).json({ error: 'Failed to generate plan' });
  }
});

export default router;
