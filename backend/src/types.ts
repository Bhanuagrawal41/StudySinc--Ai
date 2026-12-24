export interface DayPlan {
  day: number;
  date: string;
  topics: string[];
  hours: number;
  tasks: string[];
}

export interface PlanData {
  subject: string;
  strategy: string;
  study_method: string;
  priority_topics: string[];
  day_wise_plan: DayPlan[];
  youtube_recs: { title: string; channel: string; duration: string }[];
}
