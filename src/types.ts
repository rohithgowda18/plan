export type ThemeMode = 'night' | 'alpine' | 'desert';
export type TabKey = 'today' | 'life' | 'year';
export type TrackerKind = 'water' | 'sleep' | 'move' | 'read' | 'save' | 'mood';

export interface TopTask {
  id: string;
  text: string;
  done: boolean;
}

export interface HabitItem {
  id: string;
  name: string;
  weekChecks: boolean[]; // [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
}

export interface ChallengeItem {
  id: string;
  title: string;
  daysTotal: number;
  active: boolean;
  daysDone: number;
}

export interface LifeSlice {
  id: string;
  label: string;
  color: string;
  rating: number | null; // 1-10
}

export interface GoalMilestone {
  id: string;
  label: string;
  done: boolean;
}

export interface YearGoal {
  id: string;
  title: string;
  milestones: GoalMilestone[];
}

export interface PlannerState {
  theme: ThemeMode;
  roughDay: boolean;
  streakDays: number;
  cardSlots: [TrackerKind, TrackerKind, TrackerKind];
  waterCount: number;
  waterGoal: number;
  sleepHours: number;
  moveDone: boolean;
  moveLabel: string;
  readPages: number;
  readGoal: number;
  saveAmount: number;
  saveGoal: number;
  moodScore: number; // 1-5
  top3Today: TopTask[];
  top3Tomorrow: TopTask[];
  habits: HabitItem[];
  quickNotes: string[];
  challenges: ChallengeItem[];
  lifeSlices: LifeSlice[];
  monthlyLifeAvg: (number | null)[]; // 13 slots: Start, J..D
  weekPlan: string[]; // Mon..Sun
  goals2027: YearGoal[];
  loggedDates: string[]; // YYYY-MM-DD
}
