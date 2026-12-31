import type { Wrapped2026Data } from '../types';

interface Props {
  data: Wrapped2026Data;
}

export function GoalsView({ data }: Props) {
  const statusLabel = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'yes') return 'Achieved';
    if (s === 'no') return 'Carrying to 2027';
    return 'In Progress';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Goals &amp; Shifts</h1>
        <p className="page-meta">
          {data.goals.length} goals · {data.lifeShifts.length} milestones
        </p>
      </div>

      <section className="bare-section bare-section-first">
        <div className="section-bar">
          <h2 className="block-title">2026 Goals</h2>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Goal</th>
                <th>Status</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {data.goals.map((g) => (
                <tr key={g.goal}>
                  <td style={{ fontWeight: 700, width: '32%' }}>{g.goal}</td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '0.78rem', fontWeight: 600 }}>
                    {statusLabel(g.status)}
                  </td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{g.progress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bare-section">
        <div className="section-bar">
          <h2 className="block-title">Life Shifts</h2>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Milestone</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {data.lifeShifts.map((shift) => (
                <tr key={shift.milestone}>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--ink-muted)', fontSize: '0.8rem' }}>
                    {shift.date || '2026'}
                  </td>
                  <td style={{ fontWeight: 700, width: '30%' }}>{shift.milestone}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{shift.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
