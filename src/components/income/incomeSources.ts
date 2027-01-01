import { Bot, Coins, Package, Sparkles, Swords, Users } from 'lucide-react';
import type { IncomeSourceId } from '../../game/models/incomeStatistics';

export const INCOME_SOURCES: Array<{ id: IncomeSourceId; label: string; shortLabel: string; icon: typeof Swords; color: string }> = [
  { id: 'personalManual', label: 'Personal Manual', shortLabel: 'Manual', icon: Swords, color: '#D4B46A' },
  { id: 'personalAuto', label: 'Personal Auto', shortLabel: 'Automated', icon: Bot, color: '#83ADDB' },
  { id: 'guild', label: 'Guild', shortLabel: 'Guild', icon: Users, color: '#72BD96' },
];

export const INCOME_METRICS = [
  { key: 'directGold', label: 'Direct Gold', icon: Coins },
  { key: 'lootValue', label: 'Loot Value', icon: Package },
  { key: 'playerXp', label: 'Player XP', icon: Sparkles },
] as const;
