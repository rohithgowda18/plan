import { PlannerState } from '../types';

export const STORAGE_KEY = 'my_2027_planner_v1';

export const DEFAULT_STATE: PlannerState = {
  theme: 'night',
  roughDay: false,
  streakDays: 0,
  cardSlots: ['water', 'sleep', 'move'],
  waterCount: 0,
  waterGoal: 8,
  sleepHours: 8,
  moveDone: false,
  moveLabel: '30 minute walk',
  readPages: 0,
  readGoal: 10,
  saveAmount: 0,
  saveGoal: 50,
  moodScore: 3,
  top3Today: [
    { id: 't1', text: 'Ship one meaningful project task', done: false },
    { id: 't2', text: '30 minute run or walk', done: false },
    { id: 't3', text: 'Plan tomorrow before 10 PM', done: false },
  ],
  top3Tomorrow: [
    { id: 'tm1', text: 'Morning deep work block', done: false },
    { id: 'tm2', text: 'Hydrate & move 30 min', done: false },
    { id: 'tm3', text: 'Evening review', done: false },
  ],
  habits: [
    { id: 'h1', name: 'Move 30 minutes', weekChecks: [false, false, false, false, false, false, false] },
    { id: 'h2', name: 'Deep work 60 min', weekChecks: [false, false, false, false, false, false, false] },
    { id: 'h3', name: 'Phone away at dinner', weekChecks: [false, false, false, false, false, false, false] },
    { id: 'h4', name: 'Plan tomorrow', weekChecks: [false, false, false, false, false, false, false] },
  ],
  quickNotes: [],
  challenges: [
    { id: 'c1', title: 'Dry January', daysTotal: 31, active: false, daysDone: 0 },
    { id: 'c2', title: 'Walk every day', daysTotal: 30, active: false, daysDone: 0 },
    { id: 'c3', title: 'No added sugar', daysTotal: 14, active: false, daysDone: 0 },
    { id: 'c4', title: 'In bed by 11', daysTotal: 7, active: false, daysDone: 0 },
    { id: 'c5', title: 'Read 10 pages', daysTotal: 21, active: false, daysDone: 0 },
    { id: 'c6', title: 'No phone the first hour', daysTotal: 14, active: false, daysDone: 0 },
    { id: 'c7', title: 'No takeout', daysTotal: 30, active: false, daysDone: 0 },
    { id: 'c8', title: 'Make my own', daysTotal: 21, active: false, daysDone: 0 },
  ],
  lifeSlices: [
    { id: 'home', label: 'Home', color: '#38bdf8', rating: null },
    { id: 'body', label: 'Body', color: '#34d399', rating: null },
    { id: 'mind', label: 'Mind', color: '#a78bfa', rating: null },
    { id: 'money', label: 'Money', color: '#fbbf24', rating: null },
    { id: 'work', label: 'Work', color: '#60a5fa', rating: null },
    { id: 'love', label: 'Love', color: '#f472b6', rating: null },
    { id: 'family', label: 'Family', color: '#fb923c', rating: null },
    { id: 'fun', label: 'Fun', color: '#2dd4bf', rating: null },
  ],
  monthlyLifeAvg: [null, null, null, null, null, null, null, null, null, null, null, null, null],
  weekPlan: [
    'Deep work',
    'Build & ship',
    'Workout + review',
    'Outreach',
    'Plan next week',
    'Family day',
    'Rest & reset',
  ],
  goals2027: [
    {
      id: 'g1',
      title: 'Reach major career / project milestone',
      milestones: [
        { id: 'm1', label: 'Phase 1', done: false },
        { id: 'm2', label: 'Phase 2', done: false },
        { id: 'm3', label: 'Phase 3', done: false },
        { id: 'm4', label: 'Launch', done: false },
      ],
    },
    {
      id: 'g2',
      title: 'Run a half marathon',
      milestones: [
        { id: 'm5', label: 'Run 3 miles', done: false },
        { id: 'm6', label: 'Run 6 miles', done: false },
        { id: 'm7', label: 'Run 10 miles', done: false },
        { id: 'm8', label: 'Race day', done: false },
      ],
    },
    {
      id: 'g3',
      title: 'Take 2 family trips',
      milestones: [
        { id: 'm9', label: 'Pick dates', done: false },
        { id: 'm10', label: 'Trip 1', done: false },
        { id: 'm11', label: 'Book trip 2', done: false },
        { id: 'm12', label: 'Trip 2', done: false },
      ],
    },
    {
      id: 'g4',
      title: 'Save 6 months of bills',
      milestones: [
        { id: 'm13', label: '1.5 months', done: false },
        { id: 'm14', label: '3 months', done: false },
        { id: 'm15', label: '4.5 months', done: false },
        { id: 'm16', label: '6 months', done: false },
      ],
    },
  ],
  loggedDates: [],
};

export function loadState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: PlannerState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
