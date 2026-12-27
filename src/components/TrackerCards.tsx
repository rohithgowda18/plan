import React from 'react';
import { BookOpen, Droplets, Footprints, Moon, PiggyBank, Smile } from 'lucide-react';
import { PlannerState, TrackerKind } from '../types';

interface TrackerCardsProps {
  state: PlannerState;
  onChange: (patch: Partial<PlannerState>) => void;
}

const TRACKER_OPTIONS: { kind: TrackerKind; label: string }[] = [
  { kind: 'water', label: 'Water' },
  { kind: 'sleep', label: 'Sleep' },
  { kind: 'move', label: 'Move' },
  { kind: 'read', label: 'Read' },
  { kind: 'save', label: 'Save' },
  { kind: 'mood', label: 'Mood' },
];

export function TrackerCards({ state, onChange }: TrackerCardsProps) {
  const swapSlot = (slotIdx: number, kind: TrackerKind) => {
    const nextSlots: [TrackerKind, TrackerKind, TrackerKind] = [...state.cardSlots] as [
      TrackerKind,
      TrackerKind,
      TrackerKind,
    ];
    nextSlots[slotIdx] = kind;
    onChange({ cardSlots: nextSlots });
  };

  return (
    <div className="trackers-row">
      {state.cardSlots.map((kind, idx) => (
        <div
          key={`${idx}-${kind}`}
          className={`glass-card ${idx === 2 ? 'tracker-card-wide' : ''}`}
          style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.65rem' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <select
              className="glass-select"
              value={kind}
              aria-label={`Tracker card ${idx + 1}`}
              onChange={(e) => swapSlot(idx, e.target.value as TrackerKind)}
            >
              {TRACKER_OPTIONS.map((opt) => (
                <option key={opt.kind} value={opt.kind}>
                  {opt.label}
                </option>
              ))}
            </select>

            {kind === 'water' && (
              <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {state.waterCount} / {state.waterGoal}
              </span>
            )}
            {kind === 'sleep' && (
              <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {state.sleepHours}h
              </span>
            )}
            {kind === 'read' && (
              <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {state.readPages} / {state.readGoal}p
              </span>
            )}
            {kind === 'save' && (
              <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                ${state.saveAmount} / ${state.saveGoal}
              </span>
            )}
          </div>

          {kind === 'water' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', padding: '0.25rem 0' }}>
                <Droplets size={28} color="#38bdf8" />
                <span style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                  {state.waterCount} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>glasses</span>
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className="glass-btn"
                  style={{ flex: 1 }}
                  onClick={() => onChange({ waterCount: Math.max(0, state.waterCount - 1) })}
                  aria-label="Take a glass back"
                >
                  −
                </button>
                <button
                  type="button"
                  className="white-pill-btn"
                  style={{ flex: 2 }}
                  onClick={() => onChange({ waterCount: state.waterCount + 1 })}
                >
                  + 1 glass
                </button>
              </div>
            </>
          )}

          {kind === 'sleep' && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Moon size={22} color="#a78bfa" />
                  <span style={{ fontSize: '1.35rem', fontWeight: 800 }}>{state.sleepHours} hrs</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={11}
                  step={0.5}
                  value={state.sleepHours}
                  onChange={(e) => onChange({ sleepHours: parseFloat(e.target.value) })}
                  aria-label="Sleep hours"
                  style={{ width: '100%', accentColor: 'var(--accent)' }}
                />
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  How long did you sleep? (3–11h)
                </div>
              </div>
            </>
          )}

          {kind === 'move' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Footprints size={22} color="#34d399" />
                <input
                  type="text"
                  className="glass-input"
                  value={state.moveLabel}
                  onChange={(e) => onChange({ moveLabel: e.target.value })}
                  aria-label="Movement activity"
                />
              </div>
              <button
                type="button"
                className={state.moveDone ? 'white-pill-btn' : 'glass-btn'}
                style={{ width: '100%' }}
                onClick={() => onChange({ moveDone: !state.moveDone })}
              >
                {state.moveDone ? '✓ Completed today' : 'Tap to finish'}
              </button>
            </>
          )}

          {kind === 'read' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', justifyContent: 'center' }}>
                <BookOpen size={24} color="#fbbf24" />
                <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>{state.readPages} pages</span>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className="glass-btn"
                  style={{ flex: 1 }}
                  onClick={() => onChange({ readPages: Math.max(0, state.readPages - 5) })}
                >
                  −5
                </button>
                <button
                  type="button"
                  className="white-pill-btn"
                  style={{ flex: 2 }}
                  onClick={() => onChange({ readPages: state.readPages + 5 })}
                >
                  +5 pages
                </button>
              </div>
            </>
          )}

          {kind === 'save' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', justifyContent: 'center' }}>
                <PiggyBank size={24} color="#34d399" />
                <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>${state.saveAmount}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className="glass-btn"
                  style={{ flex: 1 }}
                  onClick={() => onChange({ saveAmount: Math.max(0, state.saveAmount - 10) })}
                >
                  −$10
                </button>
                <button
                  type="button"
                  className="white-pill-btn"
                  style={{ flex: 2 }}
                  onClick={() => onChange({ saveAmount: state.saveAmount + 10 })}
                >
                  +$10 saved
                </button>
              </div>
            </>
          )}

          {kind === 'mood' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center' }}>
                <Smile size={24} color="#f472b6" />
                <span style={{ fontSize: '1.2rem', fontWeight: 800 }}>{state.moodScore} / 5</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.25rem' }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={state.moodScore === n ? 'white-pill-btn' : 'glass-btn'}
                    style={{ flex: 1, padding: '0.25rem 0' }}
                    onClick={() => onChange({ moodScore: n })}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
