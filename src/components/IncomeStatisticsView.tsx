import { ChartColumn, Coins, Package, Sparkles } from 'lucide-react';
import type { IncomeStatistics, IncomeTotals } from '../game/models/incomeStatistics';
import { formatCompactNumber, formatExactNumber } from '../utils/formatNumber';
import { PageContainer, PageHeader, Tooltip } from './ui';
import { IncomeDistributionBar } from './income/IncomeDistributionBar';
import { INCOME_METRICS, INCOME_SOURCES } from './income/incomeSources';

function sum(statistics: IncomeStatistics, key: keyof IncomeTotals): number {
  return INCOME_SOURCES.reduce((total, source) => total + statistics[source.id][key], 0);
}

export function IncomeStatisticsView({ statistics, onBack }: { statistics: IncomeStatistics; onBack: () => void }) {
  const totalGold = sum(statistics, 'directGold');
  const totalLoot = sum(statistics, 'lootValue');
  const totalXp = sum(statistics, 'playerXp');
  const totals = { directGold: totalGold, lootValue: totalLoot, playerXp: totalXp };

  return <PageContainer size="standard" className="income-v166">
    <PageHeader icon={ChartColumn} title="Income Statistics" onBack={onBack} backLabel="Back" />
    <section className="income-v166-totals" aria-label="Lifetime income totals">
      <TotalCard icon={Coins} label="Total Direct Gold" value={totalGold} tone="gold" />
      <TotalCard icon={Package} label="Total Loot Value" value={totalLoot} tone="loot" />
      <TotalCard icon={Sparkles} label="Total Player XP" value={totalXp} tone="xp" />
    </section>
    <section className="income-v166-distributions" aria-labelledby="income-distribution-title">
      <header className="income-v166-section-heading"><div><h2 id="income-distribution-title">Income Distribution</h2><p>Lifetime totals split by the source recorded in your save.</p></div></header>
      {INCOME_METRICS.map((distribution) => <IncomeDistributionBar key={distribution.key} metric={distribution.key} title={distribution.label} icon={distribution.icon} statistics={statistics} total={totals[distribution.key]} />)}
      <div className="income-v166-legend" aria-label="Income source legend">{INCOME_SOURCES.map((source) => { const Icon = source.icon; return <span key={source.id}><i style={{ backgroundColor: source.color }} /><Icon size={15} />{source.shortLabel}</span>; })}</div>
    </section>
    <section className="income-v166-source-table" aria-labelledby="income-source-title">
      <header className="income-v166-section-heading"><div><h2 id="income-source-title">Income by Source</h2><p>Historical amounts recorded by each source.</p></div></header>
      <div className="income-v166-table-wrap"><table><thead><tr><th scope="col">Source</th><th scope="col">Direct Gold</th><th scope="col">Loot Value</th><th scope="col">Player XP</th></tr></thead><tbody>
        {INCOME_SOURCES.map((source) => { const Icon = source.icon; const row = statistics[source.id]; return <tr key={source.id}><th scope="row"><span className="income-v166-source-label" style={{ '--source-color': source.color } as React.CSSProperties}><Icon size={18} />{source.label}</span></th><td>{formatExactNumber(row.directGold)}</td><td>{formatExactNumber(row.lootValue)}</td><td>{formatExactNumber(row.playerXp)}</td></tr>; })}
        <tr className="income-v166-total-row"><th scope="row">Total</th><td>{formatExactNumber(totalGold)}</td><td>{formatExactNumber(totalLoot)}</td><td>{formatExactNumber(totalXp)}</td></tr>
      </tbody></table></div>
      <div className="income-v166-mobile-source-list">{INCOME_SOURCES.map((source) => { const Icon = source.icon; const row = statistics[source.id]; return <article key={source.id}><h3 style={{ '--source-color': source.color } as React.CSSProperties}><Icon size={18} />{source.label}</h3><div><span>Direct Gold</span><strong>{formatExactNumber(row.directGold)}</strong></div><div><span>Loot Value</span><strong>{formatExactNumber(row.lootValue)}</strong></div><div><span>Player XP</span><strong>{formatExactNumber(row.playerXp)}</strong></div></article>; })}</div>
      <p className="income-v166-note">Loot Value represents the base value of secured loot. It is not Gold in your wallet and may not have been sold.</p>
    </section>
  </PageContainer>;
}

function TotalCard({ icon: Icon, label, value, tone }: { icon: typeof Coins; label: string; value: number; tone: 'gold' | 'loot' | 'xp' }) {
  const exact = formatExactNumber(value);
  return <article className={`income-v166-total tone-${tone}`}><Icon size={25} /><Tooltip content={<div className="ui-tooltip-stat-content"><strong>{label}</strong><dl><div><dt>Exact total</dt><dd>{exact}</dd></div></dl></div>} variant="stat" label={`${label}: ${exact}`}><strong>{formatCompactNumber(value)}</strong></Tooltip><span>{label}</span></article>;
}
