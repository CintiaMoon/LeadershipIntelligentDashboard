import { Card } from '@/components/ui/Card';
import { chartColors } from '@/components/charts/palette';
import type { ScoringResult } from '@/types/api';
import { DIMENSIONS } from '@/utils/labels';
import { formatChange, formatScore, formatScoreCompact } from '@/utils/presentation';

interface Props {
  result: ScoringResult;
  /** display name of a dimension */
  dimensionName: (key: string) => string;
  /** change of the score since the previous assessment, only when the backend says the two are comparable */
  change?: number | string | null;
}

const RADIUS = 52;

function percent(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : null;
}

/** The score as a ring beside its four dimensions as bars: the whole picture at a glance. It only draws the stored values. */
export function ScoreSnapshot({ result, dimensionName, change }: Props) {
  const score = percent(result.leadershipIntelligenceScore);
  const rows = DIMENSIONS.map((key) => {
    const value = result.dimensions?.[key];
    const shown = value && value.status === 'VALID' ? percent(value.adjustedScore) : null;
    return { key, name: dimensionName(key), value: shown, text: shown === null ? '—' : formatScoreCompact(value?.adjustedScore) };
  });
  const summary = `Leadership Intelligence Score ${formatScore(result.leadershipIntelligenceScore)} out of 100. ${rows
    .map((r) => `${r.name} ${r.text}`)
    .join(', ')}.`;
  const changeNumber = change === null || change === undefined || change === '' ? null : Number(change);

  return (
    <Card className="p-5 sm:p-6" aria-labelledby="snapshot-heading">
      <h2 id="snapshot-heading" className="text-lg font-semibold">
        Score at a glance
      </h2>
      <div role="img" aria-label={summary} className="mt-4 grid gap-6 sm:grid-cols-[210px_1fr]">
        <div className="flex flex-col items-center rounded-2xl bg-accent-soft/70 px-4 py-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-soft">LI score</p>
          <div className="relative mt-3 grid size-36 place-items-center">
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="currentColor" className="text-accent/15" strokeWidth="9" />
              {score !== null && (
                <circle
                  cx="60"
                  cy="60"
                  r={RADIUS}
                  fill="none"
                  stroke="currentColor"
                  className="text-accent"
                  strokeWidth="9"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={`${score} 100`}
                />
              )}
            </svg>
            <div className="text-center">
              <p className="text-4xl font-semibold tracking-tight tabular-nums text-ink">{score === null ? '—' : formatScoreCompact(score)}</p>
              <p className="text-xs text-ink-faint">/100</p>
            </div>
          </div>
          {changeNumber !== null && Number.isFinite(changeNumber) && changeNumber !== 0 && (
            <p className="mt-3 text-xs font-semibold text-ink-soft">
              {changeNumber > 0 ? '▲' : '▼'} {formatChange(changeNumber)} vs last assessment
            </p>
          )}
        </div>
        <ul className="flex flex-col justify-center gap-4" aria-hidden="true">
          {rows.map((r) => (
            <li key={r.key}>
              <div className="flex justify-between text-sm text-ink-soft">
                <span>{r.name}</span>
                <span className="font-semibold tabular-nums text-ink">{r.text}</span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-line">
                {r.value !== null && <div className="h-full rounded-full" style={{ width: `${r.value}%`, background: chartColors.dimensions[r.key] }} />}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
