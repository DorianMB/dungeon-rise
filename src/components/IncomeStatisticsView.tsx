import { ArrowLeft, Bot, Coins, Package, Swords, Users, Sparkles, ChartColumn } from 'lucide-react';
import type { IncomeStatistics, IncomeSourceId, IncomeTotals } from '../game/models/incomeStatistics';

const numberFormat = new Intl.NumberFormat('en-US');
const SOURCES: Array<{ id: IncomeSourceId; label: string; icon: typeof Swords }> = [
  { id: 'personalManual', label: 'Personal Manual', icon: Swords },
  { id: 'personalAuto', label: 'Personal Auto', icon: Bot },
  { id: 'guild', label: 'Guild', icon: Users },
];

function sum(statistics: IncomeStatistics, key: keyof IncomeTotals): number {
  return SOURCES.reduce((total, source) => total + statistics[source.id][key], 0);
}

export function IncomeStatisticsView({ statistics, onBack }: { statistics: IncomeStatistics; onBack: () => void }) {
  return <main className="income-statistics-view">
    <header className="income-statistics-header"><div><ChartColumn size={28} /><h2>Income Statistics</h2></div><button className="secondary-button" onClick={onBack}><ArrowLeft size={17} />Back</button></header>
    <section className="income-total-grid" aria-label="Total income statistics">
      <TotalCard icon={Coins} label="Total Direct Gold" value={sum(statistics, 'directGold')} tone="gold" />
      <TotalCard icon={Package} label="Total Loot Value" value={sum(statistics, 'lootValue')} tone="loot" />
      <TotalCard icon={Sparkles} label="Total Player XP" value={sum(statistics, 'playerXp')} tone="xp" />
    </section>
    <section className="income-table-card" aria-label="Income by source">
      <div className="income-table-scroll"><table><thead><tr><th>Source</th><th className="income-gold">Direct Gold</th><th className="income-loot">Loot Value</th><th className="income-xp">Player XP</th></tr></thead><tbody>{SOURCES.map((source) => {
        const Icon = source.icon;
        return <tr key={source.id}><th scope="row"><Icon size={18} />{source.label}</th><td>{numberFormat.format(statistics[source.id].directGold)}</td><td>{numberFormat.format(statistics[source.id].lootValue)}</td><td>{numberFormat.format(statistics[source.id].playerXp)}</td></tr>;
      })}</tbody></table></div>
      <div className="income-source-cards">{SOURCES.map((source) => {
        const Icon = source.icon;
        return <article className="income-source-card" key={source.id}><h3><Icon size={18} />{source.label}</h3><div><span>Direct Gold</span><strong className="income-gold">{numberFormat.format(statistics[source.id].directGold)}</strong></div><div><span>Loot Value</span><strong className="income-loot">{numberFormat.format(statistics[source.id].lootValue)}</strong></div><div><span>Player XP</span><strong className="income-xp">{numberFormat.format(statistics[source.id].playerXp)}</strong></div></article>;
      })}</div>
      <p className="income-statistics-note">Loot Value is the base value of secured loot; it is not Gold in your wallet.</p>
    </section>
  </main>;
}

function TotalCard({ icon: Icon, label, value, tone }: { icon: typeof Coins; label: string; value: number; tone: 'gold' | 'loot' | 'xp' }) {
  return <article className={`income-total-card income-${tone}`}><div><Icon size={23} /><span>{label}</span></div><strong>{numberFormat.format(value)}</strong></article>;
}
