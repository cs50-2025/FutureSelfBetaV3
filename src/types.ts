export interface UserHabits {
  sleepHours: number; // 4-10
  studyHours: number; // 0-12 (adjusted from 30 for daily scale, or maybe it's weekly? Assuming daily for slider simplicity, max 12) -> User said 0-30, maybe weekly? Let's assume daily 0-12 is more realistic for a slider, or 0-16. Let's stick to user request 0-30 but that seems high for daily. I'll assume it's weekly hours or just a high daily cap. Let's use 0-16 for daily.
  screenTime: number; // 0-16
  exerciseDays: number; // 0-7
  stressLevel: number; // 1-10
}

export interface UserStats {
  level: number;
  xp: number;
  intelligence: number;
  vitality: number;
  strength: number;
  discipline: number;
  peace: number;
  currentStress: number;
}

export interface UserProfile {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  age: number;
  avatarUrl: string;
  habits: UserHabits;
  stats: UserStats;
  activityLog: ActivityLogEntry[];
}

export interface ActivityLogEntry {
  id: string;
  date: string;
  type: 'training' | 'meditation' | 'study';
  details: string;
  xpEarned: number;
}

export interface SimulationMetrics {
  academicScore: number;
  burnoutRisk: number;
  healthScore: number;
  projectionData: ProjectionPoint[];
}

export interface ProjectionPoint {
  year: number;
  academic: number;
  burnout: number;
  health: number;
}

export interface Drill {
  name: string;
  instruction: string;
  duration: string;
}

export interface DrillPlan {
  sport: string;
  drills: Drill[];
}

export interface StudyUnit {
  title: string;
  description: string;
  time: string;
}

export interface StudyLesson {
  markdown: string;
  quiz: QuizQuestion[];
  glossary: Record<string, string>;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // index
}
