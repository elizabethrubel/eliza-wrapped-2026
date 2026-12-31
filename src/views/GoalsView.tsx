import { BlackworkDivider, BlackworkPageHeader, BlackworkStar } from '../components/BlackworkOrnaments';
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
      <BlackworkPageHeader
        title="Goals & Shifts"
        meta={`${data.goals.length} goals · ${data.lifeShifts.length} milestones`}
      />

      <section className="bare-section bare-section-first">
        <div className="section-bar">
          <h2 className="block-title">
            <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
            2026 Goals
          </h2>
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
                  <td style={{ fontWeight: 600, width: '32%' }}>{g.goal}</td>
                  <td style={{ whiteSpace: 'nowrap', fontStyle: 'italic', color: 'var(--ink-secondary)' }}>
                    {statusLabel(g.status)}
                  </td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{g.progress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <BlackworkDivider variant="band" />

      <section className="bare-section">
        <div className="section-bar">
          <h2 className="block-title">
            <span className="bw-inline-mark"><BlackworkStar size={12} /></span>
            Life Shifts
          </h2>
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
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--ink-muted)' }}>
                    {shift.date || '2026'}
                  </td>
                  <td style={{ fontWeight: 600, width: '30%' }}>{shift.milestone}</td>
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
