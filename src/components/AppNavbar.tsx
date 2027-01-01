import { Coins, Menu, Settings, Sparkles, Swords, Zap } from 'lucide-react';
import { Button, IconButton, ResourceDisplay, SaveStatusIndicator } from './ui';
import type { SaveIndicatorStatus } from './ui';

export interface AppNavbarProps {
  level: number;
  levelXp: number;
  levelXpRequired: number;
  levelProgress: number;
  gold: number;
  totalXp: number;
  talentPoints: number;
  saveStatus: SaveIndicatorStatus;
  saveError: string | null;
  navigationOpen: boolean;
  navigationDisabled: boolean;
  settingsDisabled: boolean;
  onToggleNavigation: () => void;
  onSettings: () => void;
}

export function AppNavbar({ level, levelXp, levelXpRequired, levelProgress, gold, totalXp, talentPoints, saveStatus, saveError, navigationOpen, navigationDisabled, settingsDisabled, onToggleNavigation, onSettings }: AppNavbarProps) {
  return <header className="topbar app-navbar">
    <div className="app-navbar-inner">
      <div className="navbar-brand-group">
        <IconButton label={navigationOpen ? 'Close navigation' : 'Open navigation'} title={navigationDisabled ? 'Navigation is unavailable during an expedition.' : 'Navigation'} aria-expanded={navigationOpen} aria-controls="navigation-drawer" disabled={navigationDisabled} onClick={onToggleNavigation} className="navbar-menu-button"><Menu size={22} /></IconButton>
        <div className="navbar-brand"><Swords size={25} aria-hidden="true" /><span>Dungeonrise</span></div>
      </div>
      <div className="navbar-level" aria-label={`Level ${level}, ${levelXp} of ${levelXpRequired} XP to next level`}>
        <div><strong>Level {level}</strong><span className="ui-tabular-numeric">{levelXp} / {levelXpRequired} XP</span></div>
        <span className="navbar-level-track"><span style={{ width: `${Math.min(100, Math.max(0, levelProgress))}%` }} /></span>
      </div>
      <div className="navbar-resources">
        <ResourceDisplay label="Gold" value={gold} icon={Coins} tone="gold" compact />
        <ResourceDisplay label="XP" value={totalXp} icon={Sparkles} tone="experience" compact exactLabel="XP" />
        <ResourceDisplay label="TP" value={talentPoints} icon={Zap} tone="talent" compact exactLabel="Talent Points" />
      </div>
      <SaveStatusIndicator status={saveStatus} message={saveError} />
      <Button className="navbar-settings-button" variant="ghost" title={settingsDisabled ? 'Settings are available in town.' : 'Settings'} disabled={settingsDisabled} aria-label="Settings" onClick={onSettings}><Settings size={19} /><span>Settings</span></Button>
    </div>
  </header>;
}
