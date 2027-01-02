import { useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown, Coins, FlaskConical, Heart, Lock, Repeat2, Route, Shield, ShieldAlert, Sparkles, Swords } from 'lucide-react';
import { CONSUMABLES } from '../data/equipment';
import { DUNGEONS } from '../data/dungeons';
import { TALENTS } from '../data/talents';
import type { AutomationSettings, AutomationSettingsUpdate, RestockPotionId } from '../game/models/automation';
import type { ConsumableDefinition, Inventory } from '../game/models/item';
import { adjustedPotionPrice, calculatePotionHealing } from '../game/formulas/stats';
import { getTalentBonuses } from '../game/systems/progression/progression';
import { getTalismanBonuses } from '../game/systems/talisman/legendaryTalismans';
import { useExpeditionStore } from '../stores/expeditionStore';
import { Button, Modal, Select } from './ui';

type SectionId = 'exploration' | 'safety' | 'consumables' | 'repeat' | 'economy';
const sections: Array<{ id: SectionId; title: string; icon: typeof Route }> = [
  { id: 'exploration', title: 'Exploration', icon: Route }, { id: 'safety', title: 'Safety', icon: ShieldAlert },
  { id: 'consumables', title: 'Consumables', icon: FlaskConical }, { id: 'repeat', title: 'Repeat', icon: Repeat2 }, { id: 'economy', title: 'Economy', icon: Coins },
];

function Toggle({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (value: boolean) => void }) {
  return <label className="automation-drawer-toggle"><span>{label}</span><input type="checkbox" aria-label={label} checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} /><i aria-hidden="true" /></label>;
}
function LockedNotice({ talent }: { talent: string }) { const message = talent === "a founded Explorer's Guild" ? `Requires ${talent}.` : `Requires ${talent} talent.`; return <div className="automation-locked-notice"><Lock size={16} /><span><strong>Locked</strong><small>{message}</small></span></div>; }

export function AutomationSettingsDrawer({ open, completedDungeonIds, consumables, settings, unlockedTalents, guildFounded, onSettings, onClose }: {
  open: boolean; completedDungeonIds: readonly string[]; consumables: Inventory; settings: AutomationSettings;
  unlockedTalents: readonly string[]; guildFounded: boolean; onSettings: (value: AutomationSettingsUpdate) => void; onClose: () => void;
}) {
  const [expanded, setExpanded] = useState<SectionId | null>('exploration');
  const unlocked = (id: string) => unlockedTalents.includes(id);
  const bonuses = getTalentBonuses(unlockedTalents, TALENTS);
  const discoveredTalismanIds = useExpeditionStore((state) => state.discoveredTalismanIds);
  const talismanBonuses = getTalismanBonuses(discoveredTalismanIds);
  const stock = (id: string) => consumables.find((entry) => entry.itemId === id)?.quantity ?? 0;
  const potionUnlocked = (id: string) => { const definition = CONSUMABLES.find((item) => item.id === id); return !definition?.unlockDungeonId || completedDungeonIds.includes(definition.unlockDungeonId); };
  const requirement = (id?: string) => id ? DUNGEONS.find((dungeon) => dungeon.id === id)?.name ?? id : '';
  const potionName = (id: string) => CONSUMABLES.find((item) => item.id === id)?.name ?? id;
  const selectedAmount = (id: string) => { const item = CONSUMABLES.find((entry) => entry.id === id); return item ? item.effect === 'heal' ? calculatePotionHealing(item.healing, bonuses.potionHealing, talismanBonuses.potionHealing) : amount(item) : 0; };
  const summary: Record<SectionId, string> = {
    exploration: unlocked('auto-advance') ? settings.autoAdvance ? 'Configured Â· Auto Advance on' : 'Available Â· Auto Advance off' : 'Locked Â· Requires Auto Advance',
    safety: unlocked('safe-passage') ? settings.autoRetreatHp || settings.avoidPredictedDefeat ? 'Configured Â· Protection rules' : 'Available Â· No retreat rules' : 'Locked Â· Requires Safe Passage',
    consumables: unlocked('field-medic') || unlocked('battle-preparation') ? 'Available Â· Potion rules' : 'Locked Â· Requires potion talents',
    repeat: unlocked('endless-expeditions') ? settings.repeatExpedition ? `Configured Â· ${settings.repeatMode} repeat` : 'Available Â· Repeat off' : 'Locked Â· Requires Endless Expeditions',
    economy: (() => { const available = unlocked('loot-trader') || unlocked('stockkeeper') || (unlocked('guild-steward') && guildFounded); const active = [unlocked('loot-trader') && settings.autoSellLoot, unlocked('stockkeeper') && settings.autoRestockPotions, unlocked('guild-steward') && guildFounded && settings.autoClaimGuildRewards].filter(Boolean).length; return available ? `${active ? 'Configured' : 'Available'} Â· ${active} rules enabled` : 'Locked Â· Requires economy talents'; })(),
  };
  const row = (label: string, detail: string, control: ReactNode, key: string) => <div className="automation-drawer-row" key={key}><span><strong>{label}</strong><small>{detail}</small></span>{control}</div>;
  const amount = (item: ConsumableDefinition) => item.effect === 'heal' ? item.healing : item.amount;
  const range = (label: string, value: number, min: number, max: number, onChange: (value: number) => void) => <label className="automation-drawer-range"><span>{label}<strong>{value}%</strong></span><input aria-label={label} type="range" min={min} max={max} step="5" value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>;
  const modeSelect = (label: string, value: AutomationSettings['autoAttackPotion'], onChange: (value: AutomationSettings['autoAttackPotion']) => void) => <label className="automation-drawer-field">{label}<Select compact value={value} onChange={(event) => onChange(event.target.value as AutomationSettings['autoAttackPotion'])}><option value="disabled">Disabled</option><option value="expedition-start">At expedition start</option><option value="before-boss">Before a boss</option></Select></label>;
  const potionSelect = (label: string, effect: 'heal' | 'attack-boost' | 'defense-boost', selected: string, onChange: (value: string) => void, healingBonus = 0) => <label className="automation-drawer-field">{label}<Select compact value={selected} onChange={(event) => onChange(event.target.value)}>{CONSUMABLES.filter((item) => item.effect === effect).map((item) => { const itemAmount = item.effect === 'heal' ? calculatePotionHealing(item.healing, healingBonus, talismanBonuses.potionHealing) : amount(item); return <option key={item.id} value={item.id} disabled={!potionUnlocked(item.id)}>{item.name} Â· +{itemAmount} {effect === 'heal' ? 'HP' : effect === 'attack-boost' ? 'Attack' : 'Defense'} Â· Owned {stock(item.id)}{!potionUnlocked(item.id) ? ` Â· Requires ${requirement(item.unlockDungeonId)}` : ''}</option>; })}</Select></label>;

  return <Modal open={open} title={<span className="automation-drawer-title"><Sparkles size={20} />Automation Settings</span>} className="automation-settings-drawer" onClose={onClose}>
    <div className="automation-drawer-intro"><p>Configure how expeditions run. Settings never start an expedition by themselves.</p></div>
    <div className="automation-drawer-sections">
      {sections.map(({ id, title, icon: Icon }) => <section className={`automation-drawer-section ${expanded === id ? 'is-expanded' : ''}`} key={id}>
        <button className="automation-drawer-section-trigger" type="button" aria-expanded={expanded === id} onClick={() => setExpanded(expanded === id ? null : id)}><Icon size={19} /><span><strong>{title}</strong><small>{summary[id]}</small></span><ChevronDown size={18} /></button>
        {expanded === id && <div className="automation-drawer-section-content">
          {id === 'exploration' && (unlocked('auto-advance') ? row('Auto Advance', 'Continue after each cleared room when automation is started.', <Toggle label="Auto Advance" checked={settings.autoAdvance} onChange={(autoAdvance) => onSettings({ autoAdvance })} />, 'advance') : <LockedNotice talent="Auto Advance" />)}
          {id === 'safety' && (unlocked('safe-passage') ? <>
            {row('Auto Retreat', 'Retreat at or below your HP threshold.', <Toggle label="Auto Retreat by HP" checked={settings.autoRetreatHp} onChange={(autoRetreatHp) => onSettings({ autoRetreatHp })} />, 'retreat')}
            {range('HP retreat threshold', settings.hpRetreatThreshold, 5, 90, (hpRetreatThreshold) => onSettings({ hpRetreatThreshold }))}
            {row('Avoid Predicted Defeat', 'Retreat before a predicted losing fight.', <Toggle label="Avoid Predicted Defeat" checked={settings.avoidPredictedDefeat} onChange={(avoidPredictedDefeat) => onSettings({ avoidPredictedDefeat })} />, 'predict')}
          </> : <LockedNotice talent="Safe Passage" />)}
          {id === 'consumables' && <>
            {unlocked('field-medic') ? <div className="automation-drawer-card"><header><Heart size={18} /><strong>Health Potions</strong><Toggle label="Auto Healing Potion" checked={settings.autoHealingPotion} onChange={(autoHealingPotion) => onSettings({ autoHealingPotion })} /></header>
              {range('Heal at or below', settings.healingHpThreshold, 10, 90, (healingHpThreshold) => onSettings({ healingHpThreshold }))}
              {potionSelect('Potion', 'heal', settings.healingPotionType, (healingPotionType) => onSettings({ healingPotionType: healingPotionType as AutomationSettings['healingPotionType'] }), bonuses.potionHealing)}
            </div> : <LockedNotice talent="Field Medic" />}
            {unlocked('battle-preparation') ? <div className="automation-drawer-card"><header><Swords size={18} /><strong>Attack Potion</strong><span className="automation-drawer-effect">Until expedition ends</span></header><p>{potionName(settings.attackPotionType)} Â· +{selectedAmount(settings.attackPotionType)} Attack Â· Owned {stock(settings.attackPotionType)}</p>{potionSelect('Potion', 'attack-boost', settings.attackPotionType, (attackPotionType) => onSettings({ attackPotionType: attackPotionType as AutomationSettings['attackPotionType'] }))}{modeSelect('Use potion', settings.autoAttackPotion, (autoAttackPotion) => onSettings({ autoAttackPotion }))}</div> : null}
            {unlocked('battle-preparation') ? <div className="automation-drawer-card"><header><Shield size={18} /><strong>Defense Potion</strong><span className="automation-drawer-effect">Until expedition ends</span></header><p>{potionName(settings.defensePotionType)} Â· +{selectedAmount(settings.defensePotionType)} Defense Â· Owned {stock(settings.defensePotionType)}</p>{potionSelect('Potion', 'defense-boost', settings.defensePotionType, (defensePotionType) => onSettings({ defensePotionType: defensePotionType as AutomationSettings['defensePotionType'] }))}{modeSelect('Use potion', settings.autoDefensePotion, (autoDefensePotion) => onSettings({ autoDefensePotion }))}</div> : <LockedNotice talent="Battle Preparation" />}
          </>}
          {id === 'repeat' && (unlocked('endless-expeditions') ? <>
            {row('Repeat Expedition', 'Run another expedition after the current run completes.', <Toggle label="Repeat Expedition" checked={settings.repeatExpedition} disabled={!unlocked('auto-advance') || !settings.autoAdvance} onChange={(repeatExpedition) => onSettings({ repeatExpedition })} />, 'repeat')}
            {!unlocked('auto-advance') && <small className="automation-drawer-hint"><Lock size={13} />Requires Auto Advance</small>}
            <label className="automation-drawer-field">Repeat mode<Select compact value={settings.repeatMode} onChange={(event) => onSettings({ repeatMode: event.target.value as AutomationSettings['repeatMode'] })}><option value="limited">Limited</option><option value="unlimited">Unlimited</option></Select></label>
            {settings.repeatMode === 'limited' && <label className="automation-drawer-range"><span>Expedition limit<strong>{settings.expeditionLimit}</strong></span><input aria-label="Expedition limit" type="range" min="1" max="1000" value={settings.expeditionLimit} onChange={(event) => onSettings({ expeditionLimit: Number(event.target.value) })} /></label>}
            <label className="automation-drawer-range"><span>Retreat limit<strong>{settings.retreatLimit}</strong></span><input aria-label="Retreat limit" type="range" min="1" max="1000" value={settings.retreatLimit} onChange={(event) => onSettings({ retreatLimit: Number(event.target.value) })} /></label>
            <small className="automation-drawer-hint">Limits are fixed when a repeat session starts.</small>
          </> : <LockedNotice talent="Endless Expeditions" />)}
          {id === 'economy' && <>
            {unlocked('loot-trader') ? row('Auto Sell Loot', 'Sell newly secured ordinary loot after an expedition.', <Toggle label="Auto Sell Loot" checked={settings.autoSellLoot} onChange={(autoSellLoot) => onSettings({ autoSellLoot })} />, 'sell') : <LockedNotice talent="Loot Trader" />}
            {unlocked('stockkeeper') ? <div className="automation-drawer-card"><header><FlaskConical size={18} /><strong>Auto Restock Potions</strong><Toggle label="Auto Restock Potions" checked={settings.autoRestockPotions} onChange={(autoRestockPotions) => onSettings({ autoRestockPotions })} /></header>
              <label className="automation-drawer-field">Minimum Gold reserve<input type="number" min="0" value={settings.minimumGoldReserve} onChange={(event) => onSettings({ minimumGoldReserve: Number(event.target.value) })} /></label>
              {(['heal', 'attack-boost', 'defense-boost'] as const).map((effect) => <div className="automation-restock-group" key={effect}><h4>{effect === 'heal' ? 'Health potions' : effect === 'attack-boost' ? 'Attack potions' : 'Defense potions'}</h4>{CONSUMABLES.filter((item) => item.effect === effect).map((item) => { const itemId = item.id as RestockPotionId; const config = settings.restockTargets[itemId]; const available = potionUnlocked(itemId); const cost = adjustedPotionPrice(item.purchasePrice, bonuses.potionPriceReduction); return <div className={`automation-restock-item ${available ? '' : 'is-locked'}`} key={itemId}><span><strong>{item.name}</strong><small>{available ? `Owned ${stock(itemId)} Â· ${cost} Gold each` : `Locked Â· Requires ${requirement(item.unlockDungeonId)}`}</small></span><label>Target<input aria-label={`${item.name} target quantity`} type="number" min="0" max="9999" value={config.target} disabled={!available} onChange={(event) => onSettings({ restockTargets: { [itemId]: { ...config, target: Number(event.target.value) } } })} /></label><Toggle label={`Restock ${item.name}`} checked={config.enabled} disabled={!available} onChange={(enabled) => onSettings({ restockTargets: { [itemId]: { ...config, enabled } } })} /></div>; })}</div>)}
            </div> : <LockedNotice talent="Stockkeeper" />}
            {unlocked('guild-steward') && guildFounded ? row('Auto Claim Guild Rewards', 'Claim player shares after a personal expedition ends.', <Toggle label="Auto Claim Guild Rewards" checked={settings.autoClaimGuildRewards} onChange={(autoClaimGuildRewards) => onSettings({ autoClaimGuildRewards })} />, 'claim') : <LockedNotice talent={unlocked('guild-steward') ? "a founded Explorer's Guild" : 'Guild Steward'} />}
          </>}
        </div>}
      </section>)}
    </div>
    <footer className="automation-drawer-footer"><Button variant="primary" onClick={onClose}>Done</Button></footer>
  </Modal>;
}
