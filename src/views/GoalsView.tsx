import { Check, Clock, Flame, X } from 'lucide-react';
import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

export function GoalsView({ data }: Props) {
  const statusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'yes') return { cls: 'status-yes', icon: <Check size={13} />, label: 'Achieved' };
    if (s === 'no') return { cls: 'status-no', icon: <X size={13} />, label: 'Carrying to 2027' };
    return { cls: 'status-wip', icon: <Clock size={13} />, label: 'In Progress' };
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <p className="eyebrow">Accountability &amp; Chapters</p>
          <h1 className="section-title">2026 Goals &amp; Big Life Shifts</h1>
          <p className="lead-copy" style={{ marginTop: '0.3rem' }}>
            Honest check-in on the five resolutions set in last year's outro — plus the unplanned plot twists that defined 2026.
          </p>
        </div>
      </div>

      <section style={{ marginBottom: '2.25rem' }}>
        <p className="eyebrow">Part 1 · 2026 Goals Scorecard</p>
        <div style={{ display: 'grid', gap: '0.85rem' }}>
          {data.goals.map((g) => {
            const b = statusBadge(g.status);
            return (
              <article key={g.goal} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 360px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                    <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', margin: 0 }}>{g.goal}</h2>
                    <span className={`status-tag ${b.cls}`}>
                      {b.icon}
                      {b.label}
                    </span>
                  </div>
                  <p style={{ margin: '0.2rem 0 0', color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>{g.progress}</p>
                </div>
                <div style={{ flex: '0 1 280px', fontSize: '0.82rem', color: 'var(--ink-muted)', background: 'var(--bg-paper)', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)' }}>
                  <strong style={{ color: 'var(--ink-secondary)', display: 'block', marginBottom: '0.15rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Story Angle
                  </strong>
                  {g.storyAngle}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <Flame size={17} color="var(--accent-orange)" />
          <p className="eyebrow" style={{ margin: 0 }}>Part 2 · Big 2026 Life Shifts Timeline</p>
        </div>

        <div className="timeline">
          {data.lifeShifts.map((shift) => {
            const needsDate = shift.date === '2026' || !shift.date;
            return (
              <article key={shift.milestone} className="timeline-item">
                <span className="timeline-dot" />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 600, color: needsDate ? 'var(--accent-ochre)' : 'var(--accent-orange)' }}>
                    {needsDate ? 'Add month in Sheet' : shift.date}
                  </span>
                  <span className="status-tag status-wait">{shift.category}</span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.22rem', margin: '0.3rem 0 0.25rem' }}>
                  {shift.milestone}
                </h3>
                <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>{shift.note}</p>
                {shift.dataConnection && (
                  <p className="mono" style={{ margin: '0.5rem 0 0', fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                    Connected datasets: {shift.dataConnection}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
