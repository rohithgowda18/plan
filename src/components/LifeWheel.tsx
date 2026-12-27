import React from 'react';
import { LifeSlice } from '../types';

interface LifeWheelProps {
  slices: LifeSlice[];
  monthlyAvg: (number | null)[];
  onRate: (id: string, rating: number) => void;
  onSaveMonth: (monthIdx: number, val: number) => void;
}

const MONTH_LABELS = ['Start', 'J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

export function LifeWheel({ slices, monthlyAvg, onRate, onSaveMonth }: LifeWheelProps) {
  const ratedCount = slices.filter((s) => s.rating != null).length;
  const cx = 140;
  const cy = 140;
  const maxR = 104;
  const n = slices.length;

  const avgRated = ratedCount
    ? (slices.reduce((a, s) => a + (s.rating ?? 0), 0) / ratedCount).toFixed(1)
    : '—';

  return (
    <div className="two-col-grid">
      {/* Left: Interactive 8-Slice Wheel */}
      <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>My life</h2>
          <span className="day-pill">{ratedCount}/8 rated · Avg {avgRated}</span>
        </div>

        <svg viewBox="0 0 280 280" style={{ width: '100%', maxWidth: '290px', height: 'auto' }} role="img" aria-label="Wheel of Life">
          {[2, 4, 6, 8, 10].map((ring) => (
            <circle
              key={ring}
              cx={cx}
              cy={cy}
              r={(ring / 10) * maxR}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeDasharray={ring === 10 ? undefined : '3 3'}
            />
          ))}

          {slices.map((s, i) => {
            const startAngle = (i * 2 * Math.PI) / n - Math.PI / 2;
            const endAngle = ((i + 1) * 2 * Math.PI) / n - Math.PI / 2;
            const midAngle = (startAngle + endAngle) / 2;
            const r = ((s.rating ?? 1) / 10) * maxR;

            const x1 = cx + r * Math.cos(startAngle);
            const y1 = cy + r * Math.sin(startAngle);
            const x2 = cx + r * Math.cos(endAngle);
            const y2 = cy + r * Math.sin(endAngle);

            const lx = cx + (maxR + 20) * Math.cos(midAngle);
            const ly = cy + (maxR + 20) * Math.sin(midAngle);

            const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;

            return (
              <g key={s.id} style={{ cursor: 'pointer' }} onClick={() => onRate(s.id, ((s.rating ?? 0) % 10) + 1)}>
                <path
                  d={d}
                  fill={s.color}
                  fillOpacity={s.rating ? 0.42 : 0.1}
                  stroke={s.color}
                  strokeWidth="1.5"
                />
                <text
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#f8fafc"
                >
                  {s.label}
                </text>
              </g>
            );
          })}

          <circle cx={cx} cy={cy} r="28" fill="#090d16" stroke="rgba(255,255,255,0.2)" />
          <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
            {ratedCount}/8
          </text>
        </svg>

        <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Out means going great. Close to the middle means it needs you. Tap a slice or use − / + to rate 1–10.
        </p>

        {/* Monthly Trend */}
        <div style={{ width: '100%', borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>My year (monthly check-in)</span>
            <button
              type="button"
              className="glass-btn"
              style={{ padding: '0.2rem 0.6rem', minBlockSize: '30px', fontSize: '0.72rem' }}
              onClick={() => {
                if (ratedCount === 0) return;
                const avg = Number((slices.reduce((a, s) => a + (s.rating ?? 0), 0) / ratedCount).toFixed(1));
                const monthIdx = new Date().getMonth() + 1;
                onSaveMonth(monthIdx, avg);
              }}
            >
              Save this month
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13, 1fr)', gap: '0.2rem', alignItems: 'end', height: '54px' }}>
            {MONTH_LABELS.map((m, idx) => {
              const val = monthlyAvg[idx];
              const h = val != null ? Math.max(8, Math.round((val / 10) * 38)) : 4;
              return (
                <div key={`${m}-${idx}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.15rem' }}>
                  <div
                    style={{
                      width: '100%',
                      height: `${h}px`,
                      borderRadius: '4px',
                      background: val != null ? 'var(--accent)' : 'rgba(255,255,255,0.12)',
                    }}
                  />
                  <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{m}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Right: 8 Parts of My Life */}
      <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '0.2rem' }}>8 parts of my life</h2>
        {slices.map((s) => (
          <div
            key={s.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              padding: '0.45rem 0.65rem',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--glass-border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '999px',
                  background: s.color,
                  display: 'inline-block',
                }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{s.label}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {s.rating != null ? `${s.rating} / 10` : 'Not rated yet'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <button
                type="button"
                className="glass-btn"
                style={{ minInlineSize: '34px', minBlockSize: '34px', padding: 0 }}
                onClick={() => onRate(s.id, Math.max(1, (s.rating ?? 5) - 1))}
                aria-label={`Decrease ${s.label}`}
              >
                −
              </button>
              <span className="mono" style={{ width: '24px', textAlign: 'center', fontWeight: 700, fontSize: '0.82rem' }}>
                {s.rating ?? '?'}
              </span>
              <button
                type="button"
                className="glass-btn"
                style={{ minInlineSize: '34px', minBlockSize: '34px', padding: 0 }}
                onClick={() => onRate(s.id, Math.min(10, (s.rating ?? 4) + 1))}
                aria-label={`Increase ${s.label}`}
              >
                +
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
