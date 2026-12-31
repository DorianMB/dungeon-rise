import { ArrowLeft, CheckCircle, Clock, Coins, Compass, FlaskConical, Heart, Lock, Repeat2, Shield, ShieldAlert, Sparkles, Swords, Users } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import { CONSUMABLES } from '../data/equipment';
import { TALENTS } from '../data/talents';
import { isDungeonUnlocked } from '../game/models/dungeon';
import type { AutomationSettings, AutomationSettingsUpdate, RestockPotionId } from '../game/models/automation';
import type { CombatPrediction } from '../game/models/automation';
import { getTalentBonuses } from '../game/systems/progression/progression';
import type { Inventory } from '../game/models/item';
import { adjustedPotionPrice } from '../game/formulas/stats';
import { getDungeonVisual } from './dungeonVisuals';

function AutomationToggle({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled: boolean; onChange: (checked: boolean) => void }) {
  return <span className="automation-toggle"><input type="checkbox" aria-label={label} checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} /><span className="automation-switch" aria-hidden="true"><i /></span></span>;
}

export function ExplorationView({ completedDungeonIds, consumables, automationSettings, unlockedTalents, automationNotice, automationPrediction, onAutomationSettings, onStartExpedition, onStartRepeatSession, onBack }: {
  completedDungeonIds: readonly string[];
  consumables: Inventory;
  automationSettings: AutomationSettings;
  unlockedTalents: readonly string[];
  automationNotice: string | null;
  automationPrediction: { roomIndex: number; prediction: CombatPrediction } | null;
  onAutomationSettings: (settings: AutomationSettingsUpdate) => void;
  onStartExpedition: (dungeonId: string, automated: boolean) => void;
  onStartRepeatSession: (dungeonId: string) => void;
  onBack: () => void;
}) {
  const hasAutoAdvance = unlockedTalents.includes('auto-advance');
  const hasSafePassage = unlockedTalents.includes('safe-passage');
  const hasFieldMedic = unlockedTalents.includes('field-medic');
  const hasBattlePreparation = unlockedTalents.includes('battle-preparation');
  const hasEndlessExpeditions = unlockedTalents.includes('endless-expeditions');
  const hasLootTrader = unlockedTalents.includes('loot-trader');
  const hasStockkeeper = unlockedTalents.includes('stockkeeper');
  const hasGuildSteward = unlockedTalents.includes('guild-steward');
  const potionPriceReduction = getTalentBonuses(unlockedTalents, TALENTS).potionPriceReduction;
  const potionHealing = getTalentBonuses(unlockedTalents, TALENTS).potionHealing;
  const restockGroups = [
    { title: 'Health Potions', effect: 'heal', icon: Heart },
    { title: 'Attack Potions', effect: 'attack-boost', icon: Swords },
    { title: 'Defense Potions', effect: 'defense-boost', icon: Shield },
  ] as const;
  return <main className="exploration-view">
    <header className="exploration-page-header"><div><span>THE WILDS BEYOND</span><h2><Compass size={28} />Exploration</h2><p>Choose a dungeon and prepare for the journey ahead.</p><small className="exploration-completion-count">{completedDungeonIds.length} / {DUNGEONS.length} dungeons completed</small></div><button className="exploration-back-button" onClick={onBack}><ArrowLeft size={17} />Back to Town</button></header>
    <section className="automation-settings" aria-labelledby="automation-settings-title">
      <header><div><h2 id="automation-settings-title"><Sparkles size={20} />Automation Settings</h2><p>Preferences never start an expedition by themselves.</p></div><span className="automation-mode">MANUAL</span></header>
      {automationNotice && <p className="automation-notice" role="status">{automationNotice}</p>}
      {automationPrediction && <p className={`prediction-label prediction-${automationPrediction.prediction.status}`}>{automationPrediction.prediction.status === 'victory' ? 'Predicted Victory' : automationPrediction.prediction.status === 'defeat' ? 'Predicted Defeat' : `Prediction Unavailable: ${automationPrediction.prediction.reason}`}</p>}
      <div className="automation-settings-grid">
        <label className={`automation-setting ${hasAutoAdvance ? '' : 'locked'}`}><span><strong>Auto Advance</strong><small>{hasAutoAdvance ? 'Continue after each cleared room.' : 'Requires Auto Advance talent.'}</small></span><AutomationToggle label="Auto Advance" checked={automationSettings.autoAdvance} disabled={!hasAutoAdvance} onChange={(autoAdvance) => onAutomationSettings({ autoAdvance })} /></label>
        <label className={`automation-setting ${hasSafePassage ? '' : 'locked'}`}><span><strong>Auto Retreat â€” HP</strong><small>{hasSafePassage ? 'Retreat at or below the selected HP.' : 'Requires Safe Passage talent.'}</small></span><AutomationToggle label="Auto Retreat by HP" checked={automationSettings.autoRetreatHp} disabled={!hasSafePassage} onChange={(autoRetreatHp) => onAutomationSettings({ autoRetreatHp })} /></label>
        <label className={`automation-setting threshold-setting ${hasSafePassage ? '' : 'locked'}`}><span><strong><Heart size={16} />HP Retreat Threshold</strong><small>{hasSafePassage ? `${automationSettings.hpRetreatThreshold}%` : 'Requires Safe Passage talent.'}</small></span><input className="automation-range" aria-label="HP Retreat Threshold" type="range" min="5" max="90" step="5" value={automationSettings.hpRetreatThreshold} disabled={!hasSafePassage} style={{ '--range-progress': `${(automationSettings.hpRetreatThreshold - 5) / 85 * 100}%` } as React.CSSProperties} onChange={(event) => onAutomationSettings({ hpRetreatThreshold: Number(event.target.value) })} /></label>
        <label className={`automation-setting ${hasSafePassage ? '' : 'locked'}`}><span><strong><ShieldAlert size={16} />Avoid Predicted Defeat</strong><small>{hasSafePassage ? 'Retreat before a predicted losing fight.' : 'Requires Safe Passage talent.'}</small></span><AutomationToggle label="Avoid Predicted Defeat" checked={automationSettings.avoidPredictedDefeat} disabled={!hasSafePassage} onChange={(avoidPredictedDefeat) => onAutomationSettings({ avoidPredictedDefeat })} /></label>
      </div>
      <section className="consumable-automation" aria-labelledby="consumable-automation-title">
        <h3 id="consumable-automation-title"><FlaskConical size={18} />Consumable Automation</h3>
        <div className="consumable-automation-grid">
          <article className={`consumable-automation-card healing ${hasFieldMedic ? '' : 'locked'}`}>
            <header><Heart size={20} /><div><h4>Auto Healing</h4><small>{hasFieldMedic ? 'Field Medic unlocked' : 'Requires Field Medic'}</small></div><AutomationToggle label="Auto Healing Potion" checked={automationSettings.autoHealingPotion} disabled={!hasFieldMedic} onChange={(autoHealingPotion) => onAutomationSettings({ autoHealingPotion })} /></header>
            <label className="consumable-threshold"><span>Heal at or below <strong>{automationSettings.healingHpThreshold}% HP</strong></span><input className="automation-range" aria-label="Healing HP Threshold" type="range" min="10" max="90" step="5" value={automationSettings.healingHpThreshold} disabled={!hasFieldMedic} style={{ '--range-progress': `${(automationSettings.healingHpThreshold - 10) / 80 * 100}%` } as React.CSSProperties} onChange={(event) => onAutomationSettings({ healingHpThreshold: Number(event.target.value) })} /></label>
            <label className="consumable-select-label">Healing Potion Type<select aria-label="Healing Potion Type" value={automationSettings.healingPotionType} disabled={!hasFieldMedic} onChange={(event) => onAutomationSettings({ healingPotionType: event.target.value as AutomationSettings['healingPotionType'] })}>{CONSUMABLES.filter((item) => item.effect === 'heal').map((item) => { const unlocked = isConsumableUnlocked(item.unlockDungeonId, completedDungeonIds); const requirement = item.unlockDungeonId ? DUNGEONS.find((dungeon) => dungeon.id === item.unlockDungeonId)?.name ?? item.unlockDungeonId : null; return <option key={item.id} value={item.id} disabled={!unlocked}>{item.name} · +{item.healing + potionHealing} HP · Owned {consumables.find((entry) => entry.itemId === item.id)?.quantity ?? 0}{!unlocked && requirement ? ` â€” Requires ${requirement}` : ''}</option>; })}</select></label>
            <div className="potion-stock-list">{CONSUMABLES.filter((item) => item.effect === 'heal').map((item) => { const unlocked = isConsumableUnlocked(item.unlockDungeonId, completedDungeonIds); const quantity = consumables.find((entry) => entry.itemId === item.id)?.quantity ?? 0; const requirement = item.unlockDungeonId ? DUNGEONS.find((dungeon) => dungeon.id === item.unlockDungeonId)?.name ?? item.unlockDungeonId : null; return <div className={!unlocked ? 'stock-locked' : ''} key={item.id}><span>{item.name}<small>{unlocked ? `+${item.healing + potionHealing} HP${potionHealing > 0 ? ' Â· Potion Mastery' : ''}` : `Requires ${requirement}`}</small></span><b>{unlocked ? `Owned: ${quantity}` : <Lock size={14} />}</b></div>; })}</div>
          </article>
          <PotionModeCard tone="attack" title="Auto Attack Potion" talentUnlocked={hasBattlePreparation} mode={automationSettings.autoAttackPotion} selectedId={automationSettings.attackPotionType} stock={consumables.find((entry) => entry.itemId === automationSettings.attackPotionType)?.quantity ?? 0} bonus={statPotionAmount(automationSettings.attackPotionType)} completedDungeonIds={completedDungeonIds} consumables={consumables} onPotionChange={(itemId) => onAutomationSettings({ attackPotionType: itemId as AutomationSettings['attackPotionType'] })} onChange={(autoAttackPotion) => onAutomationSettings({ autoAttackPotion })} />
          <PotionModeCard tone="defense" title="Auto Defense Potion" talentUnlocked={hasBattlePreparation} mode={automationSettings.autoDefensePotion} selectedId={automationSettings.defensePotionType} stock={consumables.find((entry) => entry.itemId === automationSettings.defensePotionType)?.quantity ?? 0} bonus={statPotionAmount(automationSettings.defensePotionType)} completedDungeonIds={completedDungeonIds} consumables={consumables} onPotionChange={(itemId) => onAutomationSettings({ defensePotionType: itemId as AutomationSettings['defensePotionType'] })} onChange={(autoDefensePotion) => onAutomationSettings({ autoDefensePotion })} />
        </div>
      </section>
      <section className="economy-automation" aria-labelledby="economy-automation-title">
        <header><div><h3 id="economy-automation-title"><Coins size={18} />Economy Automation</h3><p>Transactions run after a personal expedition ends, before any repeat expedition.</p></div></header>
        <div className="economy-automation-grid">
          <article className={`economy-automation-card economy-sell ${hasLootTrader ? '' : 'locked'}`}>
            <header><Coins size={21} /><div><h4>Auto Sell Loot</h4><small>{hasLootTrader ? 'Loot Trader unlocked' : 'Requires Loot Trader'}</small></div><AutomationToggle label="Auto Sell Loot" checked={automationSettings.autoSellLoot} disabled={!hasLootTrader} onChange={(autoSellLoot) => onAutomationSettings({ autoSellLoot })} /></header>
            <p>Sell newly secured ordinary loot only. Existing items and boss-exclusive loot stay protected.</p>
          </article>
          <article className={`economy-automation-card economy-restock ${hasStockkeeper ? '' : 'locked'}`}>
            <header><FlaskConical size={21} /><div><h4>Auto Restock Potions</h4><small>{hasStockkeeper ? 'Stockkeeper unlocked' : 'Requires Stockkeeper'}</small></div><AutomationToggle label="Auto Restock Potions" checked={automationSettings.autoRestockPotions} disabled={!hasStockkeeper} onChange={(autoRestockPotions) => onAutomationSettings({ autoRestockPotions })} /></header>
            <label className="economy-reserve">Minimum Gold Reserve<input type="number" min="0" max={Number.MAX_SAFE_INTEGER} step="1" value={automationSettings.minimumGoldReserve} disabled={!hasStockkeeper} onChange={(event) => onAutomationSettings({ minimumGoldReserve: Number(event.target.value) })} /></label>
            <div className="economy-restock-list">{restockGroups.map((group) => { const GroupIcon = group.icon; return <section className="economy-restock-category" key={group.title}><h5><GroupIcon size={16} />{group.title}</h5>{CONSUMABLES.filter((item) => item.effect === group.effect).map((item) => {
              const itemId = item.id as RestockPotionId;
              const unlocked = isConsumableUnlocked(item.unlockDungeonId, completedDungeonIds);
              const current = consumables.find((entry) => entry.itemId === itemId)?.quantity ?? 0;
              const config = automationSettings.restockTargets[itemId];
              const price = adjustedPotionPrice(item.purchasePrice, potionPriceReduction);
              const requirement = item.unlockDungeonId ? DUNGEONS.find((dungeon) => dungeon.id === item.unlockDungeonId)?.name ?? item.unlockDungeonId : null;
              return <div className={`economy-restock-row ${unlocked ? '' : 'locked'}`} key={itemId}>
                <span className="economy-restock-name"><strong>{item.name}</strong><small>{unlocked ? `Owned ${current} · ${price} Gold each` : `Locked · Requires ${requirement}`}</small></span>
                <label>Target<input aria-label={`${item.name} target quantity`} type="number" min="0" max="9999" step="1" value={config.target} disabled={!hasStockkeeper || !unlocked} onChange={(event) => onAutomationSettings({ restockTargets: { [itemId]: { ...config, target: Number(event.target.value) } } })} /></label>
                <AutomationToggle label={`Restock ${item.name}`} checked={config.enabled} disabled={!hasStockkeeper || !unlocked} onChange={(enabled) => onAutomationSettings({ restockTargets: { [itemId]: { ...config, enabled } } })} />
              </div>;
            })}</section>; })}</div>
          </article>
          <article className={`economy-automation-card economy-claim ${hasGuildSteward ? '' : 'locked'}`}>
            <header><Users size={21} /><div><h4>Auto Claim Guild Rewards</h4><small>{hasGuildSteward ? 'Guild Steward unlocked' : 'Requires Guild Steward'}</small></div><AutomationToggle label="Auto Claim Guild Rewards" checked={automationSettings.autoClaimGuildRewards} disabled={!hasGuildSteward} onChange={(autoClaimGuildRewards) => onAutomationSettings({ autoClaimGuildRewards })} /></header>
            <p>Claim all available guild gold, XP, and loot when a personal expedition ends.</p>
          </article>
        </div>
      </section>
      <section className={`repeat-expedition-settings ${hasEndlessExpeditions ? '' : 'locked'}`} aria-labelledby="repeat-expedition-title">
        <header><div><h3 id="repeat-expedition-title"><Repeat2 size={18} />Repeat Expedition</h3><p>{hasEndlessExpeditions ? 'Repeat a personally completed dungeon after each finished expedition.' : 'Requires Endless Expeditions.'}</p></div><AutomationToggle label="Repeat Expedition" checked={automationSettings.repeatExpedition} disabled={!hasEndlessExpeditions || !hasAutoAdvance || !automationSettings.autoAdvance} onChange={(repeatExpedition) => onAutomationSettings({ repeatExpedition })} /></header>
        {!hasAutoAdvance && <small className="repeat-requirement"><Lock size={13} />Requires Auto Advance</small>}
        {hasEndlessExpeditions && <div className="repeat-controls"><label className="consumable-select-label">Repeat Mode<select aria-label="Repeat Mode" value={automationSettings.repeatMode} onChange={(event) => onAutomationSettings({ repeatMode: event.target.value as AutomationSettings['repeatMode'] })}><option value="limited">Limited</option><option value="unlimited">Unlimited</option></select></label>{automationSettings.repeatMode === 'limited' && <label className="repeat-limit-control"><span>Expedition Limit <strong>{automationSettings.expeditionLimit}</strong></span><input className="automation-range" aria-label="Expedition Limit" type="range" min="1" max="1000" step="1" value={automationSettings.expeditionLimit} style={{ '--range-progress': `${(automationSettings.expeditionLimit - 1) / 999 * 100}%` } as React.CSSProperties} onChange={(event) => onAutomationSettings({ expeditionLimit: Number(event.target.value) })} /></label>}<label className="repeat-limit-control"><span>Retreat Limit <strong>{automationSettings.retreatLimit}</strong></span><input className="automation-range" aria-label="Retreat Limit" type="range" min="1" max="1000" step="1" value={automationSettings.retreatLimit} style={{ '--range-progress': `${(automationSettings.retreatLimit - 1) / 999 * 100}%` } as React.CSSProperties} onChange={(event) => onAutomationSettings({ retreatLimit: Number(event.target.value) })} /></label><small>Limits are fixed when a repeat session starts.</small></div>}
      </section>
    </section>
    <section className="dungeon-selection" aria-label="Available dungeons">{DUNGEONS.map((dungeon) => {
      const unlocked = isDungeonUnlocked(dungeon, completedDungeonIds);
      const completed = completedDungeonIds.includes(dungeon.id);
      const visual = getDungeonVisual(dungeon.id);
      const DungeonIcon = visual.icon;
      const missing = dungeon.unlockRequirements.filter((id) => !completedDungeonIds.includes(id)).map((id) => DUNGEONS.find((entry) => entry.id === id)?.name ?? id);
      return <article className={`dungeon-tile dungeon-rank-${dungeon.rank} ${unlocked ? 'dungeon-unlocked' : 'dungeon-locked'} ${completed ? 'dungeon-completed' : ''}`} key={dungeon.id}>
        <div className="dungeon-tile-icon" style={{ color: visual.accent, background: visual.background }}><DungeonIcon size={32} /></div>
        <div className="dungeon-tile-copy"><h2>{dungeon.name}</h2><p>{dungeon.description}</p><div className="dungeon-tile-meta"><span>{dungeon.difficulty}</span><span>{dungeon.roomCount} rooms</span>{dungeon.minibossRoomIndex !== undefined && <span className="dungeon-miniboss-badge"><Swords size={13} />Miniboss</span>}<b className={completed ? 'dungeon-status completed' : unlocked ? 'dungeon-status unlocked' : 'dungeon-status locked'}>{completed ? <><CheckCircle size={14} />Completed</> : unlocked ? 'Unlocked' : <><Lock size={13} />Locked</>}</b></div>{!unlocked && <small className="dungeon-prerequisite">Complete {missing.join(', ')} to unlock</small>}</div>
        <div className="dungeon-start-actions"><button className="combat-button" disabled={!unlocked} onClick={() => onStartExpedition(dungeon.id, false)}><Swords size={16} />Start Expedition</button>{completed && <button className="automated-start-button" disabled={!hasAutoAdvance || !automationSettings.autoAdvance} title={!hasAutoAdvance ? 'Requires Auto Advance talent.' : !automationSettings.autoAdvance ? 'Enable Auto Advance in Automation Settings first.' : 'Start one explicitly automated expedition.'} onClick={() => onStartExpedition(dungeon.id, true)}><Clock size={16} />Start Automated Expedition</button>}{completed && <button className="repeat-expedition-start" disabled={!hasEndlessExpeditions || !hasAutoAdvance || !automationSettings.autoAdvance || !automationSettings.repeatExpedition} title={!hasEndlessExpeditions ? 'Requires Endless Expeditions.' : !hasAutoAdvance ? 'Requires Auto Advance.' : !automationSettings.autoAdvance ? 'Enable Auto Advance in Automation Settings first.' : !automationSettings.repeatExpedition ? 'Enable Repeat Expedition in Automation Settings first.' : 'Start a repeat session for this dungeon.'} onClick={() => onStartRepeatSession(dungeon.id)}><Repeat2 size={16} />Start Repeat Session</button>}{completed && (!hasAutoAdvance || !automationSettings.autoAdvance) && <small className="automation-requirement"><Lock size={13} />{!hasAutoAdvance ? 'Requires Auto Advance' : 'Enable Auto Advance above'}</small>}</div>
      </article>;
    })}</section>
  </main>;
}

function isConsumableUnlocked(unlockDungeonId: string | undefined, completedDungeonIds: readonly string[]): boolean {
  return !unlockDungeonId || completedDungeonIds.includes(unlockDungeonId);
}
function statPotionAmount(itemId: string): number {
  const item = CONSUMABLES.find((entry) => entry.id === itemId);
  return item && item.effect !== 'heal' ? item.amount : 0;
}

function PotionModeCard({ tone, title, talentUnlocked, mode, selectedId, stock, consumables, bonus, completedDungeonIds, onPotionChange, onChange }: { tone: 'attack' | 'defense'; title: string; talentUnlocked: boolean; mode: AutomationSettings['autoAttackPotion']; selectedId: AutomationSettings['attackPotionType'] | AutomationSettings['defensePotionType']; stock: number; consumables: Inventory; bonus: number; completedDungeonIds: readonly string[]; onPotionChange: (itemId: string) => void; onChange: (mode: AutomationSettings['autoAttackPotion']) => void }) {
  const Icon = tone === 'attack' ? Swords : Shield;
  const effect = tone === 'attack' ? 'attack-boost' : 'defense-boost';
  const choices = CONSUMABLES.filter((item) => item.effect === effect);
  const itemName = choices.find((item) => item.id === selectedId)?.name ?? (tone === 'attack' ? 'Attack Potion' : 'Defense Potion');
  return <article className={`consumable-automation-card ${tone} ${talentUnlocked ? '' : 'locked'}`}>
    <header><Icon size={20} /><div><h4>{title}</h4><small>{talentUnlocked ? `Battle Preparation unlocked Â· +${bonus} ${tone === 'attack' ? 'Attack' : 'Defense'}` : 'Requires Battle Preparation'}</small></div></header>
    <div className="consumable-stock-summary"><span>{itemName} stock</span><strong>{stock}</strong></div>
    <label className="consumable-select-label">Potion Type<select aria-label={`${title} type`} value={selectedId} disabled={!talentUnlocked} onChange={(event) => onPotionChange(event.target.value)}>{choices.map((item) => { const unlocked = isConsumableUnlocked(item.unlockDungeonId, completedDungeonIds); const requirement = item.unlockDungeonId ? DUNGEONS.find((dungeon) => dungeon.id === item.unlockDungeonId)?.name ?? item.unlockDungeonId : null; const amount = item.effect === 'heal' ? item.healing : item.amount; return <option key={item.id} value={item.id} disabled={!unlocked}>{item.name} · +{amount} {tone === 'attack' ? 'ATK' : 'DEF'} · Owned {consumables.find((entry) => entry.itemId === item.id)?.quantity ?? 0}{!unlocked && requirement ? ` â€” Requires ${requirement}` : ''}</option>; })}</select></label>
    <label className="consumable-select-label">Use potion<select aria-label={`${title} mode`} value={mode} disabled={!talentUnlocked} onChange={(event) => onChange(event.target.value as AutomationSettings['autoAttackPotion'])}><option value="disabled">Disabled</option><option value="expedition-start">Expedition Start</option><option value="before-boss">Before Boss</option></select></label>
  </article>;
}

