import type { LucideIcon } from 'lucide-react';
import type { IncomeStatistics, IncomeTotals } from '../../game/models/incomeStatistics';
import { formatCompactNumber, formatExactNumber } from '../../utils/formatNumber';
import { Tooltip } from '../ui';
import { INCOME_SOURCES } from './incomeSources';

export function IncomeDistributionBar({ metric, title, icon: Icon, statistics, total }: { metric: keyof IncomeTotals; title: string; icon: LucideIcon; statistics: IncomeStatistics; total: number }) {
  const entries = INCOME_SOURCES.map((source) => {
    const raw = statistics[source.id][metric];
    const value = Number.isFinite(raw) ? Math.max(0, raw) : 0;
    return { ...source, value, percent: total > 0 ? value / total * 100 : 0 };
  });
  const noData = total <= 0;
  return <article className="income-v166-distribution" aria-label={`${title} distribution`}>
    <header><span><Icon size={18} />{title}</span><strong>{noData ? 'No data yet' : `${formatCompactNumber(total)} total`}</strong></header>
    <div className={`income-v166-distribution-track${noData ? ' is-empty' : ''}`} role="img" aria-label={noData ? `${title}: no data yet` : `${title} by source: ${entries.map((entry) => `${entry.label} ${entry.percent.toFixed(1)} percent (${formatExactNumber(entry.value)})`).join(', ')}`}>
      {!noData && entries.map((entry) => entry.value > 0 && <div key={entry.id} className="income-v166-segment-item" style={{ flex: `0 0 ${entry.percent}%` }}><Tooltip content={`${entry.label}: ${formatExactNumber(entry.value)} (${entry.percent.toFixed(1)}%)`} className="income-v166-segment-tooltip"><span className="income-v166-segment" style={{ backgroundColor: entry.color }}>{entry.percent >= 16 ? `${entry.percent.toFixed(0)}%` : ''}</span></Tooltip></div>)}
    </div>
    <div className="income-v166-distribution-details">{entries.map((entry) => <div key={entry.id}><span className="income-v166-distribution-source"><i style={{ backgroundColor: entry.color }} /><span>{entry.label}</span></span><strong>{entry.percent.toFixed(1)}%</strong><span>{formatExactNumber(entry.value)}</span></div>)}</div>
  </article>;
}
