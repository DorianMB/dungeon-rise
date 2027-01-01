import { Anvil, Backpack, House, Mountain, Sparkles, Store, Users } from 'lucide-react';
import { TownNavigationCard } from './TownNavigationCard';
import { GUILD_CREATION_COST } from '../data/guild';
import { PageHeader } from './ui';

export type TownDestination = 'town' | 'exploration' | 'inventory' | 'merchant' | 'talents' | 'guild' | 'blacksmith';

export function TownView({ completedDungeonCount, dungeonCount, talentPoints, gold, guildUnlocked, guildFounded, activeExplorerCount, blacksmithUnlocked, onNavigate }: {
  completedDungeonCount: number;
  dungeonCount: number;
  talentPoints: number;
  gold: number;
  guildUnlocked: boolean;
  guildFounded: boolean;
  activeExplorerCount: number;
  blacksmithUnlocked: boolean;
  onNavigate: (destination: TownDestination) => void;
}) {
  return <main className="town-hub">
    <PageHeader icon={House} title="Town" description="Choose your next step, Explorer." context="WELCOME BACK" />
    <section className="town-navigation-grid" aria-label="Town destinations">
      <TownNavigationCard featured icon={Mountain} title="Exploration" description="Explore dungeons, defeat monsters and collect loot." tone="gold" metric={`${completedDungeonCount} / ${dungeonCount} dungeons completed`} onClick={() => onNavigate('exploration')} />
      <TownNavigationCard icon={Backpack} title="Inventory" description="Manage your loot and equipment." tone="blue" onClick={() => onNavigate('inventory')} />
      <TownNavigationCard icon={Store} title="Merchant" description="Buy equipment and sell your loot." tone="gold" onClick={() => onNavigate('merchant')} />
      <TownNavigationCard icon={Anvil} title="Blacksmith" description="Upgrade your owned weapons and armor." tone="orange" statusLocked={!blacksmithUnlocked} disabled={!blacksmithUnlocked} status={blacksmithUnlocked ? 'Upgrade equipment with boss trophies' : 'Complete Forgotten Caverns to unlock'} onClick={() => onNavigate('blacksmith')} />
      <TownNavigationCard icon={Sparkles} title="Talents" description="Improve your explorer's abilities." tone="purple" metric={`${talentPoints} talent points available`} onClick={() => onNavigate('talents')} />
      <TownNavigationCard icon={Users} title="Explorer's Guild" description="Manage your hired explorers." tone="green" metric={guildFounded ? `${activeExplorerCount} explorers on expeditions` : undefined} statusLocked={!guildUnlocked} status={!guildUnlocked ? 'Complete Emberfall Keep to unlock' : guildFounded ? 'Guild founded' : gold < GUILD_CREATION_COST ? `Not Enough Gold · Foundation ${GUILD_CREATION_COST.toLocaleString('en-US')} Gold` : `Found Guild · ${GUILD_CREATION_COST.toLocaleString('en-US')} Gold`} onClick={() => onNavigate('guild')} />
    </section>
  </main>;
}
