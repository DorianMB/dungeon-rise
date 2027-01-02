import { Coins, Crown, FlaskRound, Gem, Heart, PackageOpen, Shield, Sparkles, Swords, Timer } from 'lucide-react';
import type { RoomDefinition } from '../../game/models/dungeon';
import type { MonsterDefinition } from '../../game/models/monster';
import type { TalentBonuses } from '../../game/formulas/stats';
import type { TalismanBonuses } from '../../game/models/legendaryTalisman';
import { getTreasureReward } from '../../data/dungeons';
import { LOOT_ITEMS } from '../../data/loot';
import { getMonsterVisual } from '../monsterIcons';
import { getMonsterCategory } from '../../game/models/monster';
import { MONSTER_PASSIVE_ABILITIES } from '../../data/monsterAbilities';
import { MonsterPassiveView } from '../MonsterPassiveView';
import { adjustedMonsterGold, adjustedMonsterXp, applyFractionalReward } from '../../game/formulas/stats';
import { ArtImage } from '../ui/ArtImage';
import { CompactValue } from '../ui';

export function NextEncounterCard({ room, dungeonId, monster, bonuses, talismanBonuses, goldRemainder, xpRemainder }: { room: RoomDefinition; dungeonId: string; monster?: MonsterDefinition; bonuses: TalentBonuses; talismanBonuses: TalismanBonuses; goldRemainder: number; xpRemainder: number }) {
  if (room.type === 'treasure') {
    const reward = getTreasureReward(dungeonId);
    const items = [...reward.guaranteed, ...bonuses.treasureItems].reduce<Record<string, number>>((result, entry) => { result[entry.itemId] = (result[entry.itemId] ?? 0) + entry.quantity; return result; }, {});
    return <section className="next-encounter-card next-encounter-treasure"><h2>Next Encounter</h2><div className="next-encounter-content"><span className="next-encounter-portrait treasure"><Gem size={50} /></span><div className="next-encounter-copy"><h3>Treasure Room</h3><div className="next-treasure-rewards"><span><Coins size={18} /><CompactValue value={applyFractionalReward(reward.goldReward, talismanBonuses.personalGold, goldRemainder).reward} unit="Gold" /></span>{Object.entries(items).map(([id, quantity]) => <span key={id}><PackageOpen size={18} />{LOOT_ITEMS.find((item) => item.id === id)?.name ?? id} Ã—{quantity}</span>)}</div></div></div></section>;
  }
  if (!monster) return <section className="next-encounter-card next-encounter-unknown"><h2>Next Encounter</h2><div className="next-encounter-content"><span className="next-encounter-portrait unknown"><FlaskRound size={48} /></span><div className="next-encounter-copy"><h3>Encounter details unavailable</h3></div></div></section>;
  const visual = getMonsterVisual(monster.id);
  const Icon = visual.icon;
  const category = getMonsterCategory(monster);
  const interval = monster.stats.attackIntervalMs * (1 + bonuses.enemyAttackIntervalIncrease);
  const gold = adjustedMonsterGold(monster.goldReward, bonuses.goldRewardIncrease + talismanBonuses.personalGold, goldRemainder);
  const xp = adjustedMonsterXp(monster.xpReward, bonuses.xpRewardIncrease + talismanBonuses.personalXp, xpRemainder);
  return <section className={`next-encounter-card next-encounter-${category}`}><h2>Next Encounter</h2><div className="next-encounter-content"><ArtImage category="monsters" assetId={monster.id} icon={Icon} iconSize={54} alt={`${monster.name} portrait`} className="next-encounter-portrait" loading="eager" fetchPriority="low" style={{ color: visual.color, background: `${visual.color}20` }} /><div className="next-encounter-copy"><h3>{monster.name}{category === 'miniboss' && <b className="monster-category-badge miniboss"><Swords size={13} />Miniboss</b>}{category === 'boss' && <b className="monster-category-badge boss"><Crown size={13} />Boss</b>}</h3><div className="next-encounter-stats"><span><Heart size={18} />{monster.stats.maxHp} HP</span><span><Swords size={18} />{monster.stats.attack} ATK</span><span><Shield size={18} />{monster.stats.defense} DEF</span><span><Timer size={18} />{(interval / 1000).toFixed(1)}s</span><span><Coins size={18} /><CompactValue value={gold} unit="Gold" /></span><span><Sparkles size={18} /><CompactValue value={xp} unit="XP" /></span></div>{monster.passiveIds.map((id) => <MonsterPassiveView compact key={id} ability={MONSTER_PASSIVE_ABILITIES[id]} showHeading={false} className="next-encounter-passive" />)}</div></div></section>;
}
