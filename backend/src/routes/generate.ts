import { Router } from 'express';
import Plan from '../models/plan';
import { chatJSON } from '../lib/llm';
import type { PlanData } from '../types';

const router = Router();

router.post('/', async (req, res) => {
  const { subject, days, hours, level, syllabus } = req.body;

  if (!subject || !days || !hours || !syllabus) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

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
      subject,
      daysLeft: parseInt(days, 10),
      hoursPerDay: parseInt(hours, 10),
      planData,
    });
    return res.json({ id: savedPlan._id, ...planData });
  } catch (err) {
    console.error('Error:', (err as Error).message);
    return res.status(500).json({ error: 'Failed to generate plan' });
  }
});

export default router;
