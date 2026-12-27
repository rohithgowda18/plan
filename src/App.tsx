import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Flame,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { DEFAULT_STATE, loadState, saveState } from './data/defaults';
import { PlannerState, TabKey, ThemeMode } from './types';
import { TrackerCards } from './components/TrackerCards';
import { LifeWheel } from './components/LifeWheel';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning.';
  if (h < 17) return 'Good afternoon.';
  return 'Good evening.';
}

function getFormattedDate(): { full: string; weekdayIdx: number; iso: string } {
  const now = new Date();
  const full = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const jsDay = now.getDay(); // 0=Sun..6=Sat
  const weekdayIdx = jsDay === 0 ? 6 : jsDay - 1; // 0=Mon..6=Sun
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return { full, weekdayIdx, iso: `${yyyy}-${mm}-${dd}` };
}

function getDaysUntil2027(): number {
  const now = new Date();
  const target = new Date(2027, 0, 1);
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export default function App() {
  const [state, setState] = useState<PlannerState>(() => loadState());
  const [tab, setTab] = useState<TabKey>('today');
  const [planTomorrow, setPlanTomorrow] = useState<boolean>(false);
  const [quickInput, setQuickInput] = useState<string>('');
  const [editGoals, setEditGoals] = useState<boolean>(false);
  const moreDialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const dateInfo = getFormattedDate();
  const daysTo2027 = getDaysUntil2027();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    saveState(state);
  }, [state]);

  const patchState = (patch: Partial<PlannerState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  // Daily Score (0-100) from 3 cards + Top 3 + Habits
  const score = useMemo(() => {
    const waterPts = Math.min(1, state.waterCount / Math.max(1, state.waterGoal)) * 15;
    const sleepPts = state.sleepHours >= 7 ? 15 : Math.max(0, (state.sleepHours / 7) * 15);
    const movePts = state.moveDone ? 20 : 0;
    const top3Done = state.top3Today.filter((t) => t.done).length;
    const top3Pts = (top3Done / Math.max(1, state.top3Today.length)) * 30;
    const habitDone = state.habits.filter((h) => h.weekChecks[dateInfo.weekdayIdx]).length;
    const habitPts = (habitDone / Math.max(1, state.habits.length)) * 20;
    return Math.round(waterPts + sleepPts + movePts + top3Pts + habitPts);
  }, [state, dateInfo.weekdayIdx]);

  const activeTopList = planTomorrow ? state.top3Tomorrow : state.top3Today;

  const toggleTopTask = (id: string) => {
    if (planTomorrow) return;
    const next = state.top3Today.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    const logged = state.loggedDates.includes(dateInfo.iso)
      ? state.loggedDates
      : [...state.loggedDates, dateInfo.iso];
    patchState({ top3Today: next, loggedDates: logged });
  };

  const updateTopTaskText = (id: string, text: string) => {
    if (planTomorrow) {
      patchState({ top3Tomorrow: state.top3Tomorrow.map((t) => (t.id === id ? { ...t, text } : t)) });
    } else {
      patchState({ top3Today: state.top3Today.map((t) => (t.id === id ? { ...t, text } : t)) });
    }
  };

  const toggleHabitDay = (habitId: string, dayIdx: number) => {
    const next = state.habits.map((h) => {
      if (h.id !== habitId) return h;
      const wc = [...h.weekChecks];
      wc[dayIdx] = !wc[dayIdx];
      return { ...h, weekChecks: wc };
    });
    patchState({ habits: next });
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = quickInput.trim();
    if (!val) return;
    if (val.toLowerCase() === 'rough day') {
      patchState({ roughDay: !state.roughDay });
    } else {
      patchState({ quickNotes: [val, ...state.quickNotes].slice(0, 12) });
    }
    setQuickInput('');
  };

  const handleBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-2027-backup-${dateInfo.iso}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        setState({ ...DEFAULT_STATE, ...parsed });
        moreDialogRef.current?.close();
      } catch {
        alert('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const ringRadius = 56;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (score / 100) * ringCirc;

  return (
    <>
      <div className="app-wrap">
        {/* Top Header */}
        <header className="top-bar">
          <div>
            <div className="date-eyebrow">
              <span>{dateInfo.full}</span>
              <span className="day-pill">{state.weekPlan[dateInfo.weekdayIdx] || 'Focus day'}</span>
            </div>
            <h1 className="greeting">
              {state.roughDay ? 'Rough day? Just do 1 thing.' : getGreeting()}
            </h1>
          </div>

          <div className="nav-controls">
            <div className="segmented-tabs" role="tablist" aria-label="Planner views">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'today'}
                className="seg-btn"
                onClick={() => setTab('today')}
              >
                Today
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'life'}
                className="seg-btn"
                onClick={() => setTab('life')}
              >
                Life
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'year'}
                className="seg-btn"
                onClick={() => setTab('year')}
              >
                My 2027
              </button>
            </div>

            {tab === 'year' && (
              <button type="button" className="glass-btn" onClick={() => setEditGoals((v) => !v)}>
                {editGoals ? 'Done' : 'Edit'}
              </button>
            )}

            <button
              type="button"
              className="glass-btn"
              aria-label="Theme, backup, and settings"
              onClick={() => moreDialogRef.current?.showModal()}
            >
              <MoreHorizontal size={18} />
            </button>
          </div>
        </header>

        {/* TAB 1: TODAY */}
        {tab === 'today' && (
          <div className="today-grid">
            {/* Left: Score Ring & Streak */}
            <aside className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.75rem' }}>
              <div style={{ position: 'relative', width: '140px', height: '140px' }}>
                <svg viewBox="0 0 140 140" style={{ width: '100%', height: '100%' }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--accent)" />
                      <stop offset="100%" stopColor="#f59e0b" />
                    </linearGradient>
                  </defs>
                  <circle cx="70" cy="70" r={ringRadius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
                  <circle
                    cx="70"
                    cy="70"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#scoreGrad)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 70 70)"
                    style={{ transition: 'stroke-dashoffset 0.35s ease' }}
                  />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '2.1rem', fontWeight: 800, lineHeight: 1 }}>{score}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>today</span>
                </div>
              </div>

              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                Fill in your 3 cards each day. When your good days have something in common, it shows here.
              </p>

              <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', fontWeight: 700 }}>
                  <Flame size={15} color="#f59e0b" />
                  {state.streakDays} days in a row
                </span>
                <button
                  type="button"
                  className={`glass-btn ${state.roughDay ? 'active' : ''}`}
                  style={{ padding: '0.28rem 0.65rem', fontSize: '0.74rem' }}
                  onClick={() => patchState({ roughDay: !state.roughDay })}
                >
                  {state.roughDay ? 'Rough day is on' : 'Rough day?'}
                </button>
              </div>
            </aside>

            {/* Center: 3 Tracker Cards + Pick a Challenge */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <TrackerCards state={state} onChange={patchState} />

              <section className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.65rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Pick a challenge</h2>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    Miss a day and you don&apos;t start over.
                  </span>
                </div>

                <div className="challenges-grid">
                  {state.challenges.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      className={`challenge-btn ${ch.active ? 'active' : ''}`}
                      onClick={() => {
                        const next = state.challenges.map((c) => {
                          if (c.id !== ch.id) return c;
                          if (!c.active) return { ...c, active: true, daysDone: Math.max(1, c.daysDone) };
                          return { ...c, daysDone: (c.daysDone + 1) % (c.daysTotal + 1) };
                        });
                        patchState({ challenges: next });
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.82rem' }}>{ch.title}</span>
                      <span className="mono" style={{ fontSize: '0.7rem', color: ch.active ? 'var(--accent)' : 'var(--text-muted)' }}>
                        {ch.active ? `${ch.daysDone} / ${ch.daysTotal} days` : `${ch.daysTotal} days`}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>

            {/* Right: Top 3, Habits, Quick Add */}
            <aside className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                  <h2 style={{ fontSize: '1rem', fontWeight: 800 }}>
                    {planTomorrow ? 'Tomorrow' : 'Top 3'}
                  </h2>
                  <button
                    type="button"
                    className="glass-btn"
                    style={{ padding: '0.2rem 0.6rem', fontSize: '0.72rem', minBlockSize: '30px' }}
                    onClick={() => setPlanTomorrow((v) => !v)}
                  >
                    {planTomorrow ? 'Back to today' : 'Plan tomorrow'}
                  </button>
                </div>

                {activeTopList.map((task) => (
                  <div key={task.id} className="task-row">
                    <label className="sphere-check">
                      <input
                        type="checkbox"
                        disabled={planTomorrow}
                        checked={task.done}
                        onChange={() => toggleTopTask(task.id)}
                        aria-label={task.text}
                      />
                      <span className="sphere-dot">
                        {task.done && <Check size={13} strokeWidth={3} />}
                      </span>
                    </label>
                    <input
                      type="text"
                      className={`task-input ${!planTomorrow && task.done ? 'done' : ''}`}
                      value={task.text}
                      onChange={(e) => updateTopTaskText(task.id, e.target.value)}
                      aria-label="Task title"
                    />
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '0.7rem' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.4rem' }}>Habits</h2>
                {state.habits.map((h) => {
                  const checked = h.weekChecks[dateInfo.weekdayIdx];
                  return (
                    <div key={h.id} className="task-row">
                      <label className="sphere-check">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleHabitDay(h.id, dateInfo.weekdayIdx)}
                          aria-label={h.name}
                        />
                        <span className="sphere-dot">
                          {checked && <Check size={13} strokeWidth={3} />}
                        </span>
                      </label>
                      <span style={{ fontSize: '0.86rem', color: checked ? 'var(--text-muted)' : 'var(--text-main)' }}>
                        {h.name}
                      </span>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleQuickAdd} style={{ display: 'flex', gap: '0.4rem', borderTop: '1px solid var(--glass-border)', paddingTop: '0.7rem' }}>
                <input
                  type="text"
                  className="glass-input"
                  placeholder='Add anything (try "rough day")'
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                />
                <button type="submit" className="white-pill-btn" aria-label="Add note" style={{ padding: '0 0.75rem' }}>
                  <Plus size={16} />
                </button>
              </form>

              {state.quickNotes.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {state.quickNotes.map((n, i) => (
                    <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                      <span>• {n}</span>
                      <button
                        type="button"
                        style={{ background: 'transparent', border: 0, color: 'var(--text-muted)', cursor: 'pointer' }}
                        onClick={() => patchState({ quickNotes: state.quickNotes.filter((_, idx) => idx !== i) })}
                        aria-label="Remove note"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </aside>
          </div>
        )}

        {/* TAB 2: LIFE WHEEL */}
        {tab === 'life' && (
          <LifeWheel
            slices={state.lifeSlices}
            monthlyAvg={state.monthlyLifeAvg}
            onRate={(id, rating) =>
              patchState({
                lifeSlices: state.lifeSlices.map((s) => (s.id === id ? { ...s, rating } : s)),
              })
            }
            onSaveMonth={(monthIdx, val) => {
              const next = [...state.monthlyLifeAvg];
              next[monthIdx] = val;
              patchState({ monthlyLifeAvg: next });
            }}
          />
        )}

        {/* TAB 3: MY 2027 */}
        {tab === 'year' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="two-col-grid">
              {/* Habits Weekly Matrix */}
              <section className="glass-card">
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.65rem' }}>
                  Habits Weekly Matrix
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr repeat(7, 28px)', gap: '0.3rem', alignItems: 'center', fontSize: '0.76rem' }}>
                  <span />
                  {WEEKDAYS.map((d, idx) => (
                    <span
                      key={d}
                      className="mono"
                      style={{
                        textAlign: 'center',
                        fontWeight: 700,
                        color: idx === dateInfo.weekdayIdx ? 'var(--amber)' : 'var(--text-muted)',
                      }}
                    >
                      {d[0]}
                    </span>
                  ))}

                  {state.habits.map((h) => (
                    <React.Fragment key={h.id}>
                      <span style={{ fontSize: '0.82rem', paddingRight: '0.35rem' }}>{h.name}</span>
                      {h.weekChecks.map((done, dIdx) => (
                        <button
                          key={dIdx}
                          type="button"
                          onClick={() => toggleHabitDay(h.id, dIdx)}
                          aria-label={`${h.name} ${WEEKDAYS[dIdx]}`}
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '999px',
                            border: '1px solid var(--glass-border)',
                            background: done ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
                            color: done ? '#090d16' : 'transparent',
                            cursor: 'pointer',
                            fontWeight: 800,
                            fontSize: '0.72rem',
                          }}
                        >
                          ✓
                        </button>
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              </section>

              {/* This Week */}
              <section className="glass-card">
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.65rem' }}>This week</h2>
                <div className="week-grid">
                  {WEEKDAYS.map((d, idx) => (
                    <div key={d} className={`day-capsule ${idx === dateInfo.weekdayIdx ? 'today' : ''}`}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: idx === dateInfo.weekdayIdx ? 'var(--amber)' : 'var(--text-muted)' }}>
                        {d}
                      </span>
                      <textarea
                        rows={3}
                        value={state.weekPlan[idx]}
                        aria-label={`${d} plan`}
                        onChange={(e) => {
                          const next = [...state.weekPlan];
                          next[idx] = e.target.value;
                          patchState({ weekPlan: next });
                        }}
                        style={{
                          width: '100%',
                          background: 'transparent',
                          border: 0,
                          color: 'var(--text-main)',
                          fontSize: '0.7rem',
                          textAlign: 'center',
                          resize: 'none',
                          outline: 'none',
                        }}
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* 2027 Goals */}
            <section className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>2027 goals</h2>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Tap milestones as you hit them</span>
              </div>
              <div className="two-col-grid">
                {state.goals2027.map((g) => {
                  const pct = Math.round(
                    (g.milestones.filter((m) => m.done).length / g.milestones.length) * 100
                  );
                  return (
                    <div
                      key={g.id}
                      style={{
                        padding: '0.8rem',
                        borderRadius: '14px',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid var(--glass-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.55rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
                        {editGoals ? (
                          <input
                            type="text"
                            className="glass-input"
                            value={g.title}
                            onChange={(e) =>
                              patchState({
                                goals2027: state.goals2027.map((item) =>
                                  item.id === g.id ? { ...item, title: e.target.value } : item
                                ),
                              })
                            }
                          />
                        ) : (
                          <strong style={{ fontSize: '0.92rem' }}>{g.title}</strong>
                        )}
                        <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 700 }}>
                          {pct}%
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {g.milestones.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            className={`milestone-pill ${m.done ? 'done' : ''}`}
                            onClick={() =>
                              patchState({
                                goals2027: state.goals2027.map((item) =>
                                  item.id === g.id
                                    ? {
                                        ...item,
                                        milestones: item.milestones.map((ms) =>
                                          ms.id === m.id ? { ...ms, done: !ms.done } : ms
                                        ),
                                      }
                                    : item
                                ),
                              })
                            }
                          >
                            {m.done ? '✓ ' : ''}
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Persistent 2027 Timeline Footer */}
      <footer className="year-bar">
        <div className="year-bar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={15} color="#f59e0b" />
            <strong style={{ fontSize: '0.88rem' }}>2027</strong>
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {daysTo2027 === 0 ? 'Happy 2027!' : `${daysTo2027} days away`}
            </span>
          </div>
          <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            {state.loggedDates.length} days logged · Local &amp; Private
          </div>
        </div>
      </footer>

      {/* More / Theme / Backup Modal */}
      <dialog
        ref={moreDialogRef}
        className="more-dialog"
        onClick={(e) => {
          if (e.target === moreDialogRef.current) moreDialogRef.current?.close();
        }}
      >
        <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.75rem' }}>Theme &amp; Data</h2>

        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
            Atmosphere Theme
          </div>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {(['night', 'alpine', 'desert'] as ThemeMode[]).map((t) => (
              <button
                key={t}
                type="button"
                className={state.theme === t ? 'white-pill-btn' : 'glass-btn'}
                style={{ flex: 1, textTransform: 'capitalize' }}
                onClick={() => patchState({ theme: t })}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
          <button type="button" className="glass-btn" onClick={handleBackup}>
            <Download size={15} />
            Back up data (JSON)
          </button>

          <button type="button" className="glass-btn" onClick={() => fileInputRef.current?.click()}>
            <Upload size={15} />
            Restore from backup
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleRestoreFile} />

          <button
            type="button"
            className="glass-btn"
            style={{ color: '#fca5a5' }}
            onClick={() => {
              if (window.confirm('Reset all planner data to defaults?')) {
                setState(DEFAULT_STATE);
                moreDialogRef.current?.close();
              }
            }}
          >
            <RotateCcw size={15} />
            Reset planner
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="white-pill-btn" onClick={() => moreDialogRef.current?.close()}>
            Done
          </button>
        </div>
      </dialog>
    </>
  );
}
