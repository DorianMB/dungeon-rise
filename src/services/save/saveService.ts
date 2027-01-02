import { z } from 'zod';
import { decrypt, encrypt } from '../encryption/encryptionService';
import type { ActiveExpeditionSave } from '../../game/models/dungeon';
import type { CombatSpeed } from '../../game/models/combat';
import type { Inventory } from '../../game/models/item';
import type { OwnedEquipment } from '../../game/models/player';
import { DEFAULT_AUTOMATION_SETTINGS, type AutomationSettings } from '../../game/models/automation';
import type { GuildState, LegacyGuildState, PreProgressionGuildState, PreUpgradeGuildState } from '../../game/models/guild';
import { createEmptyIncomeStatistics, type IncomeStatistics } from '../../game/models/incomeStatistics';
import { createEmptyGuildState, createEmptyGuildUpgradeRanks } from '../../game/models/guild';
import { TALENTS } from '../../data/talents';
import { EQUIPMENT } from '../../data/equipment';
import { DUNGEONS } from '../../data/dungeons';
import { DEFAULT_UI_PREFERENCES, type UiPreferences } from '../../game/models/uiPreferences';
import { sanitizeEquipmentUpgradeRanks } from '../../game/systems/blacksmith/blacksmith';
import { sanitizeDiscoveredTalismanIds } from '../../game/systems/talisman/legendaryTalismans';
import { advanceGuildState, getDungeonProgression, getExplorerProgression, getGuildDungeon, getMissionDurationMs, migrateLegacyGuildState, migratePreProgressionGuildState, migratePreUpgradeGuildState } from '../../game/systems/guild/guild';

const KEY = 'dungeonrise-save';
const RESET_TOKEN_KEY = 'dungeonrise-save-reset-token';
const WRITE_LEASE_KEY = 'dungeonrise-save-write-lease';
const CURRENT_SCHEMA_VERSION = 19;
const inventorySchema = z.array(z.object({ itemId: z.string(), quantity: z.number().int().positive() }));
const activeExpeditionSchema = z.object({ id: z.string().min(1), dungeonId: z.string().min(1), completedRooms: z.number().int().nonnegative(), temporaryGold: z.number().nonnegative(), loot: inventorySchema, earnedXp: z.number().nonnegative(), activeElapsedMs: z.number().nonnegative() });
const legacySaveFields = {
  savedAt: z.string(), gold: z.number().nonnegative(), totalXp: z.number().nonnegative(), inventory: inventorySchema,
  consumables: inventorySchema.default([]), ownedEquipment: z.array(z.object({ itemId: z.string(), purchasePrice: z.number().nullable() })),
  equippedWeaponId: z.string(), equippedArmorId: z.string(), completedDungeonIds: z.array(z.string()),
  level: z.number().int().positive().default(1), availableTalentPoints: z.number().int().nonnegative().default(0), unlockedTalents: z.array(z.string()).default([]),
};
const combatSpeedSchema = z.union([z.literal(1), z.literal(1.5), z.literal(2)]).catch(1);
const saveFields = { ...legacySaveFields, combatSpeed: combatSpeedSchema };
const currentTalentIdSchema = z.enum(TALENTS.map((talent) => talent.id) as [string, ...string[]]);
const currentSaveFields = { ...saveFields, unlockedTalents: z.array(currentTalentIdSchema).default([]) };
const equipmentUpgradeRanksSchema = z.record(z.string(), z.unknown()).catch({});
const guildRewardPoolSchema = z.object({ grossValue: z.number().nonnegative(), commissionPaid: z.number().nonnegative(), netGold: z.number().nonnegative(), xp: z.number().nonnegative(), loot: inventorySchema, completedMissions: z.number().int().nonnegative() });
const legacyGuildStateSchema = z.object({ founded: z.boolean(), revision: z.number().int().nonnegative(), explorers: z.array(z.object({ profileId: z.string(), status: z.enum(['idle', 'exploring']), dungeonId: z.string().nullable(), missionElapsedMs: z.number().nonnegative(), missionCycle: z.number().int().nonnegative(), pending: guildRewardPoolSchema })).max(6) });
const explorerNameSchema = z.string().min(1).max(30).refine((name) => name.trim().length > 0 && !/[\u0000-\u001F\u007F-\u009F]/.test(name));
const recruitmentCandidateSchema = z.object({ id: z.string().min(1), name: explorerNameSchema, explorationPower: z.number().int().positive(), speed: z.number().positive(), recruitmentCost: z.number().int().nonnegative() });
const recruitmentSelectionSchema = z.object({ id: z.string().min(1), dungeonRank: z.number().int().min(3), candidates: z.array(recruitmentCandidateSchema).length(3).refine((candidates) => new Set(candidates.map((candidate) => candidate.id)).size === 3) });
const preProgressionExplorerSchema = recruitmentCandidateSchema.extend({ status: z.enum(['idle', 'exploring']), dungeonId: z.string().nullable(), missionElapsedMs: z.number().nonnegative(), missionCycle: z.number().int().nonnegative(), pending: guildRewardPoolSchema });
const preProgressionGuildStateSchema = z.object({ founded: z.boolean(), revision: z.number().int().nonnegative(), explorers: z.array(preProgressionExplorerSchema).refine((explorers) => new Set(explorers.map((explorer) => explorer.id)).size === explorers.length), recruitmentSelection: recruitmentSelectionSchema.nullable().default(null) });
const explorerRankSchema = z.enum(['Recruit', 'Trained', 'Veteran']);
const guildExplorerSchema = preProgressionExplorerSchema.extend({ rank: explorerRankSchema, explorerXp: z.number().int().min(0).max(2250), lastLevelUpMissionCycle: z.number().int().nonnegative().nullable() });
const preUpgradeGuildStateSchema = z.object({ founded: z.boolean(), revision: z.number().int().nonnegative(), explorers: z.array(guildExplorerSchema).refine((explorers) => new Set(explorers.map((explorer) => explorer.id)).size === explorers.length), recruitmentSelection: recruitmentSelectionSchema.nullable().default(null) });
const guildUpgradeRanksSchema = z.object({ 'expedition-logistics': z.number().int().min(0).max(5), 'trade-network': z.number().int().min(0).max(5), 'research-archives': z.number().int().min(0).max(5), 'loot-specialists': z.number().int().min(0).max(5) });
const guildStateSchema = preUpgradeGuildStateSchema.extend({ upgrades: guildUpgradeRanksSchema.default(createEmptyGuildUpgradeRanks()), openRecruitmentSlots: z.number().int().min(0).max(20).default(0) });
const v14GuildStateSchema = guildStateSchema.refine((guild) => !guild.founded || (guild.openRecruitmentSlots >= 2 && guild.openRecruitmentSlots >= guild.explorers.length), 'A founded guild must retain its open recruitment slots.');
const guildProcessedAtSchema = z.union([z.number().int().nonnegative(), z.null()]).catch(null);
const baseAutomationSettingsObject = z.object({ autoAdvance: z.boolean().catch(false), autoRetreatHp: z.boolean().catch(false), hpRetreatThreshold: z.number().int().min(5).max(90).refine((value) => value % 5 === 0).catch(25), avoidPredictedDefeat: z.boolean().catch(false) });
const baseAutomationSettingsSchema = baseAutomationSettingsObject.catch(DEFAULT_AUTOMATION_SETTINGS);
const v11AutomationSettingsObject = baseAutomationSettingsObject.extend({
  autoHealingPotion: z.boolean().catch(false),
  healingHpThreshold: z.number().int().min(10).max(90).refine((value) => value % 5 === 0).catch(50),
  healingPotionType: z.enum(['health-potion', 'greater-health-potion', 'superior-health-potion', 'grand-health-potion', 'supreme-health-potion']).catch('health-potion'),
  attackPotionType: z.enum(['attack-potion', 'greater-attack-potion', 'superior-attack-potion']).catch('attack-potion'),
  defensePotionType: z.enum(['defense-potion', 'greater-defense-potion', 'superior-defense-potion']).catch('defense-potion'),
  autoAttackPotion: z.enum(['disabled', 'expedition-start', 'before-boss']).catch('disabled'),
  autoDefensePotion: z.enum(['disabled', 'expedition-start', 'before-boss']).catch('disabled'),
});
const v11AutomationSettingsSchema = v11AutomationSettingsObject.catch(DEFAULT_AUTOMATION_SETTINGS);
const v12AutomationSettingsObject = v11AutomationSettingsObject.extend({
  repeatExpedition: z.boolean().catch(false),
  repeatMode: z.enum(['limited', 'unlimited']).catch('limited'),
  expeditionLimit: z.number().int().min(1).max(1000).catch(10),
  retreatLimit: z.number().int().min(1).max(1000).catch(3),
});
const restockTargetsSchema = z.object({
  'health-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(20) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['health-potion']),
  'greater-health-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(10) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['greater-health-potion']),
  'superior-health-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(5) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['superior-health-potion']),
  'attack-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(5) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['attack-potion']),
  'defense-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(5) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['defense-potion']),
  'grand-health-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(0) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['grand-health-potion']),
  'supreme-health-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(0) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['supreme-health-potion']),
  'greater-attack-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(0) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['greater-attack-potion']),
  'superior-attack-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(0) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['superior-attack-potion']),
  'greater-defense-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(0) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['greater-defense-potion']),
  'superior-defense-potion': z.object({ enabled: z.boolean().catch(false), target: z.number().int().min(0).max(9999).catch(0) }).default(DEFAULT_AUTOMATION_SETTINGS.restockTargets['superior-defense-potion']),
});
const automationSettingsSchema = v12AutomationSettingsObject.extend({
  autoSellLoot: z.boolean().catch(false),
  autoRestockPotions: z.boolean().catch(false),
  autoClaimGuildRewards: z.boolean().catch(false),
  minimumGoldReserve: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER).catch(500),
  restockTargets: restockTargetsSchema.default(DEFAULT_AUTOMATION_SETTINGS.restockTargets),
}).catch(DEFAULT_AUTOMATION_SETTINGS);
const v1Schema = z.object({ schemaVersion: z.literal(1), ...legacySaveFields });
const v2Schema = z.object({ schemaVersion: z.literal(2), ...legacySaveFields, activeExpedition: activeExpeditionSchema.nullable().default(null) });
const v3Schema = z.object({ schemaVersion: z.literal(3), ...legacySaveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), combatSpeed: combatSpeedSchema });
const v4Schema = z.object({ schemaVersion: z.literal(4), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null) });
const v5Schema = z.object({ schemaVersion: z.literal(5), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: legacyGuildStateSchema.default({ founded: false, revision: 0, explorers: [] }) });
const v6Schema = z.object({ schemaVersion: z.literal(6), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: preProgressionGuildStateSchema.default({ founded: false, revision: 0, explorers: [], recruitmentSelection: null }) });
const v7Schema = z.object({ schemaVersion: z.literal(7), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: preUpgradeGuildStateSchema.default({ founded: false, revision: 0, explorers: [], recruitmentSelection: null }) });
const v8Schema = z.object({ schemaVersion: z.literal(8), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: guildStateSchema.default(createEmptyGuildState()) });
const v9Schema = z.object({ schemaVersion: z.literal(9), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: guildStateSchema.default(createEmptyGuildState()), guildProcessedAtMs: guildProcessedAtSchema });
const v10Schema = z.object({ schemaVersion: z.literal(10), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: guildStateSchema.default(createEmptyGuildState()), guildProcessedAtMs: guildProcessedAtSchema, automationSettings: baseAutomationSettingsSchema.default(DEFAULT_AUTOMATION_SETTINGS) });
const v11Schema = z.object({ schemaVersion: z.literal(11), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: guildStateSchema.default(createEmptyGuildState()), guildProcessedAtMs: guildProcessedAtSchema, automationSettings: v11AutomationSettingsSchema.default(DEFAULT_AUTOMATION_SETTINGS) });
const v12AutomationSettingsSchema = v12AutomationSettingsObject.catch(DEFAULT_AUTOMATION_SETTINGS);
const v12Schema = z.object({ schemaVersion: z.literal(12), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: guildStateSchema.default(createEmptyGuildState()), guildProcessedAtMs: guildProcessedAtSchema, automationSettings: v12AutomationSettingsSchema.default(DEFAULT_AUTOMATION_SETTINGS) });
const v13Schema = z.object({ schemaVersion: z.literal(13), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: guildStateSchema.default(createEmptyGuildState()), guildProcessedAtMs: guildProcessedAtSchema, automationSettings: automationSettingsSchema.default(DEFAULT_AUTOMATION_SETTINGS), lastEconomySettlementId: z.string().min(1).nullable().default(null) });
const incomeTotalsSchema = z.object({ directGold: z.number().int().nonnegative(), lootValue: z.number().int().nonnegative(), playerXp: z.number().int().nonnegative() });
const incomeStatisticsSchema = z.object({ personalManual: incomeTotalsSchema, personalAuto: incomeTotalsSchema, guild: incomeTotalsSchema }).default(createEmptyIncomeStatistics());
const v14Schema = z.object({ schemaVersion: z.literal(14), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: v14GuildStateSchema.default(createEmptyGuildState()), guildProcessedAtMs: guildProcessedAtSchema, automationSettings: automationSettingsSchema.default(DEFAULT_AUTOMATION_SETTINGS), lastEconomySettlementId: z.string().min(1).nullable().default(null), xpRemainder: z.number().int().min(0).max(99).default(0), incomeStatistics: incomeStatisticsSchema });
const v15Schema = z.object({ schemaVersion: z.literal(15), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: v14GuildStateSchema.default(createEmptyGuildState()), guildProcessedAtMs: guildProcessedAtSchema, automationSettings: automationSettingsSchema.default(DEFAULT_AUTOMATION_SETTINGS), lastEconomySettlementId: z.string().min(1).nullable().default(null), xpRemainder: z.number().int().min(0).max(99).default(0), incomeStatistics: incomeStatisticsSchema });
const v16Schema = z.object({ schemaVersion: z.literal(16), ...currentSaveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: v14GuildStateSchema.default(createEmptyGuildState()), guildProcessedAtMs: guildProcessedAtSchema, automationSettings: automationSettingsSchema.default(DEFAULT_AUTOMATION_SETTINGS), lastEconomySettlementId: z.string().min(1).nullable().default(null), xpRemainder: z.number().int().min(0).max(99).default(0), incomeStatistics: incomeStatisticsSchema });
const v17Schema = z.object({ schemaVersion: z.literal(17), ...currentSaveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: v14GuildStateSchema.default(createEmptyGuildState()), guildProcessedAtMs: guildProcessedAtSchema, automationSettings: automationSettingsSchema.default(DEFAULT_AUTOMATION_SETTINGS), lastEconomySettlementId: z.string().min(1).nullable().default(null), xpRemainder: z.number().int().min(0).max(99).default(0), incomeStatistics: incomeStatisticsSchema, equipmentUpgradeRanks: equipmentUpgradeRanksSchema.default({}) });
const uiPreferencesSchema = z.object({
  exploration: z.object({ filter: z.enum(['all', 'favorites', 'uncompleted', 'completed', 'locked']).catch('all'), favoriteDungeonIds: z.array(z.string()).catch([]), lastDungeonId: z.string().nullable().catch(null) }).default(DEFAULT_UI_PREFERENCES.exploration),
  inventory: z.object({ tab: z.enum(['Loot', 'Equipment', 'Consumables']).catch('Loot'), lootFilter: z.enum(['All', 'Ordinary Loot', 'Boss Trophies']).catch('All'), equipmentFilter: z.enum(['All', 'Weapons', 'Armor', 'Equipped']).catch('All'), consumableFilter: z.enum(['All', 'Health', 'Attack', 'Defense']).catch('All'), lootSort: z.enum(['Name', 'Quantity', 'Unit Value', 'Total Value', 'Rarity']).catch('Name'), equipmentSort: z.enum(['Name', 'Effective Attack / Defense', 'Upgrade Rank', 'Base Value']).catch('Name'), consumableSort: z.enum(['Name', 'Quantity', 'Effect Strength', 'Unit Value']).catch('Name'), descending: z.boolean().catch(false), viewMode: z.enum(['grid', 'compact']).catch('grid') }).default(DEFAULT_UI_PREFERENCES.inventory),
  merchant: z.object({ tab: z.enum(['Weapons', 'Armor', 'Potions', 'Sell Loot']).catch('Weapons'), upgradesOnly: z.boolean().catch(false), affordableOnly: z.boolean().catch(false), tierOpen: z.record(z.string(), z.boolean()).catch({}) }).default(DEFAULT_UI_PREFERENCES.merchant),
  blacksmith: z.object({ tab: z.enum(['weapon', 'armor']).catch('weapon'), filter: z.enum(['All', 'Upgrade Available']).catch('All') }).default(DEFAULT_UI_PREFERENCES.blacksmith),
  talents: z.object({ branch: z.string().catch('all') }).default(DEFAULT_UI_PREFERENCES.talents),
  guild: z.object({ tab: z.enum(['explorers', 'recruitment', 'upgrades', 'rewards']).catch('explorers'), filter: z.enum(['all', 'exploring', 'idle']).catch('all'), sort: z.enum(['name', 'level', 'power', 'speed', 'remaining', 'gold', 'gold-rate', 'xp-rate', 'loot-rate', 'total-rate']).catch('name'), descending: z.boolean().catch(false) }).default(DEFAULT_UI_PREFERENCES.guild),
}).default(DEFAULT_UI_PREFERENCES);
const v18Schema = z.object({ schemaVersion: z.literal(18), ...currentSaveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), guild: v14GuildStateSchema.default(createEmptyGuildState()), guildProcessedAtMs: guildProcessedAtSchema, automationSettings: automationSettingsSchema.default(DEFAULT_AUTOMATION_SETTINGS), lastEconomySettlementId: z.string().min(1).nullable().default(null), xpRemainder: z.number().int().min(0).max(99).default(0), incomeStatistics: incomeStatisticsSchema, equipmentUpgradeRanks: equipmentUpgradeRanksSchema.default({}), uiPreferences: uiPreferencesSchema });
const v19Schema = v18Schema.extend({ schemaVersion: z.literal(19), discoveredTalismanIds: z.array(z.string().min(1)).catch([]) });
const envelopeSchema = z.object({ schemaVersion: z.number().int().positive(), iv: z.string(), ciphertext: z.string() });
export interface SaveData {
  schemaVersion: number; savedAt: string; gold: number; totalXp: number; inventory: Inventory; consumables: Inventory;
  ownedEquipment: OwnedEquipment[]; equippedWeaponId: string; equippedArmorId: string; completedDungeonIds: string[];
  level: number; availableTalentPoints: number; unlockedTalents: string[]; equipmentUpgradeRanks: Record<string, number>; activeExpedition: ActiveExpeditionSave | null; combatSpeed: CombatSpeed; guild: GuildState; guildProcessedAtMs: number | null; automationSettings: AutomationSettings;
  discoveredTalismanIds: string[];
  lastEconomySettlementId: string | null; xpRemainder: number; incomeStatistics: IncomeStatistics; uiPreferences: UiPreferences;
}
export type SaveSnapshot = Omit<SaveData, 'schemaVersion' | 'savedAt'>;
export interface SaveEnvelope { schemaVersion: number; iv: string; ciphertext: string; }
let writeQueue: Promise<void> = Promise.resolve();
function enqueueWrite<T>(operation: () => Promise<T> | T): Promise<T> { const result = writeQueue.then(operation); writeQueue = result.then(() => undefined, () => undefined); return result; }
async function withWriteLock<T>(operation: () => Promise<T> | T): Promise<T> {
  if (navigator.locks) return navigator.locks.request('dungeonrise-save-write-v1', { mode: 'exclusive' }, operation);
  const owner = crypto.randomUUID();
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    let lease: { owner: string; expiresAt: number } | null = null;
    try {
      const raw = localStorage.getItem(WRITE_LEASE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed === 'object' && parsed !== null && 'owner' in parsed && 'expiresAt' in parsed && typeof parsed.owner === 'string' && typeof parsed.expiresAt === 'number') lease = { owner: parsed.owner, expiresAt: parsed.expiresAt };
      }
    } catch { lease = null; }
    if (!lease || lease.expiresAt <= Date.now()) {
      const leaseRaw = JSON.stringify({ owner, expiresAt: Date.now() + 30_000 });
      localStorage.setItem(WRITE_LEASE_KEY, leaseRaw);
      if (localStorage.getItem(WRITE_LEASE_KEY) === leaseRaw) {
        try { return await operation(); }
        finally {
          try {
            const current = localStorage.getItem(WRITE_LEASE_KEY);
            if (current) { const parsed = JSON.parse(current) as { owner?: unknown }; if (parsed.owner === owner) localStorage.removeItem(WRITE_LEASE_KEY); }
          } catch { /* The lease will expire if storage becomes unavailable. */ }
        }
      }
    }
    await new Promise<void>((resolve) => window.setTimeout(resolve, 20 + Math.floor(Math.random() * 30)));
  }
  throw new Error('Unable to acquire the save write lock. Close other game tabs and retry.');
}
type PreV14Save = Omit<SaveData, 'schemaVersion' | 'lastEconomySettlementId' | 'xpRemainder' | 'incomeStatistics' | 'equipmentUpgradeRanks' | 'uiPreferences' | 'discoveredTalismanIds'> & { schemaVersion: number; lastEconomySettlementId?: string | null; xpRemainder?: number; incomeStatistics?: IncomeStatistics };
function refundOldTalents(previous: Omit<PreV14Save, 'schemaVersion' | 'combatSpeed' | 'guild' | 'guildProcessedAtMs' | 'automationSettings' | 'lastEconomySettlementId' | 'xpRemainder' | 'incomeStatistics'> & { schemaVersion: number; combatSpeed?: CombatSpeed }): PreV14Save {
  return { ...previous, combatSpeed: previous.combatSpeed ?? 1, guild: createEmptyGuildState(), guildProcessedAtMs: null, automationSettings: DEFAULT_AUTOMATION_SETTINGS, availableTalentPoints: Math.max(0, previous.level - 1), unlockedTalents: [], activeExpedition: null, lastEconomySettlementId: null, xpRemainder: 0, incomeStatistics: createEmptyIncomeStatistics() };
}
function migratePreV14(save: PreV14Save): SaveData {
  const maximumInheritedSlots = save.guild.founded ? Math.max(getDungeonProgression(save.completedDungeonIds).completedCount * 2, save.guild.explorers.length) : 0;
  const resizedGuild: GuildState = {
    ...save.guild,
    openRecruitmentSlots: Math.max(save.guild.openRecruitmentSlots ?? 0, maximumInheritedSlots),
    explorers: save.guild.explorers.map((explorer) => {
      if (explorer.status !== 'exploring' || !explorer.dungeonId) return explorer;
      const dungeon = getGuildDungeon(explorer.dungeonId);
      if (!dungeon) return explorer;
      const speed = getExplorerProgression(explorer, save.guild.upgrades).effectiveSpeed;
      const oldDuration = Math.max(1, Math.round(dungeon.baseDurationMs / 3 / speed));
      const nextDuration = getMissionDurationMs({ speed }, dungeon);
      const fraction = Math.min(1, Math.max(0, explorer.missionElapsedMs / oldDuration));
      return { ...explorer, missionElapsedMs: Math.round(fraction * nextDuration) };
    }),
  };
  const settledGuild = advanceGuildState(resizedGuild, 0);
  return { ...save, schemaVersion: save.schemaVersion, guild: settledGuild, lastEconomySettlementId: save.lastEconomySettlementId ?? null, xpRemainder: 0, incomeStatistics: createEmptyIncomeStatistics(), equipmentUpgradeRanks: {}, uiPreferences: DEFAULT_UI_PREFERENCES, discoveredTalismanIds: [] };
}
async function decodeEnvelope(serialized: string): Promise<SaveData> {
  let parsedJson: unknown;
  try { parsedJson = JSON.parse(serialized); } catch { throw new Error('The save file is not valid JSON.'); }
  const parsedEnvelope = envelopeSchema.safeParse(parsedJson);
  if (!parsedEnvelope.success) throw new Error('This file is not a valid Dungeonrise save envelope.');
  const envelope = parsedEnvelope.data;
  if (envelope.schemaVersion > CURRENT_SCHEMA_VERSION) throw new Error(`Save schema version ${envelope.schemaVersion} is newer than this game supports.`);
  if (envelope.schemaVersion < 1) throw new Error(`Save schema version ${envelope.schemaVersion} is not supported.`);
  let payloadJson: unknown;
  try { payloadJson = JSON.parse(await decrypt(envelope)); } catch (error) {
    if (error instanceof Error && error.message.includes('schema version')) throw error;
    throw new Error('The save could not be decrypted. It may be damaged or incompatible.');
  }
  const parsedVersion = z.object({ schemaVersion: z.number().int().positive() }).safeParse(payloadJson);
  if (!parsedVersion.success) throw new Error('The decrypted save contents are invalid or incomplete.');
  const version = parsedVersion.data.schemaVersion;
  if (version !== envelope.schemaVersion) throw new Error('The save envelope and its contents have different versions.');
  if (version === 1) { const result = v1Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 1 save failed validation and cannot be loaded.'); return migratePreV14({ ...refundOldTalents({ ...result.data, activeExpedition: null }), automationSettings: DEFAULT_AUTOMATION_SETTINGS }); }
  if (version === 2) { const result = v2Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 2 save failed validation and cannot be loaded.'); return migratePreV14({ ...refundOldTalents(result.data), automationSettings: DEFAULT_AUTOMATION_SETTINGS }); }
  if (version === 3) { const result = v3Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 3 save failed validation and cannot be loaded.'); return migratePreV14({ ...result.data, guild: createEmptyGuildState(), guildProcessedAtMs: null, automationSettings: DEFAULT_AUTOMATION_SETTINGS }); }
  if (version === 4) { const result = v4Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 4 save failed validation and cannot be loaded.'); return migratePreV14({ ...result.data, guild: createEmptyGuildState(), guildProcessedAtMs: null, automationSettings: DEFAULT_AUTOMATION_SETTINGS }); }
  if (version === 5) { const result = v5Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 5 save failed validation and cannot be loaded.'); return migratePreV14({ ...result.data, guild: migrateLegacyGuildState(result.data.guild as LegacyGuildState), guildProcessedAtMs: null, automationSettings: DEFAULT_AUTOMATION_SETTINGS }); }
  if (version === 6) { const result = v6Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 6 save failed validation and cannot be loaded.'); return migratePreV14({ ...result.data, guild: migratePreProgressionGuildState(result.data.guild as PreProgressionGuildState), guildProcessedAtMs: null, automationSettings: DEFAULT_AUTOMATION_SETTINGS }); }
  if (version === 7) { const result = v7Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 7 save failed validation and cannot be loaded.'); return migratePreV14({ ...result.data, guild: migratePreUpgradeGuildState(result.data.guild as PreUpgradeGuildState), guildProcessedAtMs: null, automationSettings: DEFAULT_AUTOMATION_SETTINGS }); }
  if (version === 8) { const result = v8Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 8 save failed validation and cannot be loaded.'); return migratePreV14({ ...result.data, guildProcessedAtMs: null, automationSettings: DEFAULT_AUTOMATION_SETTINGS }); }
  if (version === 9) { const result = v9Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 9 save failed validation and cannot be loaded.'); return migratePreV14({ ...result.data, automationSettings: DEFAULT_AUTOMATION_SETTINGS }); }
  if (version === 10) { const result = v10Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 10 save failed validation and cannot be loaded.'); return migratePreV14({ ...result.data, automationSettings: { ...DEFAULT_AUTOMATION_SETTINGS, ...result.data.automationSettings } }); }
  if (version === 11) { const result = v11Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 11 save failed validation and cannot be loaded.'); return migratePreV14({ ...result.data, automationSettings: { ...DEFAULT_AUTOMATION_SETTINGS, ...result.data.automationSettings } }); }
  if (version === 12) { const result = v12Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 12 save failed validation and cannot be loaded.'); return migratePreV14({ ...result.data, automationSettings: { ...DEFAULT_AUTOMATION_SETTINGS, ...result.data.automationSettings }, lastEconomySettlementId: null }); }
  if (version === 13) { const result = v13Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 13 save failed validation and cannot be loaded.'); return migratePreV14(result.data); }
  if (version === 14) { const result = v14Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 14 save failed validation and cannot be loaded.'); return { ...result.data, equipmentUpgradeRanks: {}, uiPreferences: DEFAULT_UI_PREFERENCES, discoveredTalismanIds: [] }; }
  if (version === 15) { const result = v15Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 15 save failed validation and cannot be loaded.'); return { ...result.data, equipmentUpgradeRanks: {}, uiPreferences: DEFAULT_UI_PREFERENCES, discoveredTalismanIds: [] }; }
  if (version === 16) { const result = v16Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 16 save failed validation and cannot be loaded.'); return { ...result.data, equipmentUpgradeRanks: {}, uiPreferences: DEFAULT_UI_PREFERENCES, discoveredTalismanIds: [] }; }
  if (version === 17) { const result = v17Schema.safeParse(payloadJson); if (!result.success) throw new Error('The save failed validation and cannot be loaded.'); return { ...result.data, schemaVersion: 17, equipmentUpgradeRanks: sanitizeEquipmentUpgradeRanks(result.data.equipmentUpgradeRanks, result.data.ownedEquipment, EQUIPMENT), uiPreferences: DEFAULT_UI_PREFERENCES, discoveredTalismanIds: [] }; }
  if (version === 18) { const result = v18Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 18 save failed validation and cannot be loaded.'); const validDungeonIds = new Set(DUNGEONS.map((dungeon) => dungeon.id)); const prefs = result.data.uiPreferences; return { ...result.data, equipmentUpgradeRanks: sanitizeEquipmentUpgradeRanks(result.data.equipmentUpgradeRanks, result.data.ownedEquipment, EQUIPMENT), uiPreferences: { ...prefs, exploration: { ...prefs.exploration, favoriteDungeonIds: [...new Set(prefs.exploration.favoriteDungeonIds.filter((id) => validDungeonIds.has(id)))], lastDungeonId: prefs.exploration.lastDungeonId && validDungeonIds.has(prefs.exploration.lastDungeonId) ? prefs.exploration.lastDungeonId : null } }, discoveredTalismanIds: [] }; }
  if (version === CURRENT_SCHEMA_VERSION) { const result = v19Schema.safeParse(payloadJson); if (!result.success) throw new Error('The save failed validation and cannot be loaded.'); const validDungeonIds = new Set(DUNGEONS.map((dungeon) => dungeon.id)); const prefs = result.data.uiPreferences; return { ...result.data, discoveredTalismanIds: sanitizeDiscoveredTalismanIds(result.data.discoveredTalismanIds), equipmentUpgradeRanks: sanitizeEquipmentUpgradeRanks(result.data.equipmentUpgradeRanks, result.data.ownedEquipment, EQUIPMENT), uiPreferences: { ...prefs, exploration: { ...prefs.exploration, favoriteDungeonIds: [...new Set(prefs.exploration.favoriteDungeonIds.filter((id) => validDungeonIds.has(id)))], lastDungeonId: prefs.exploration.lastDungeonId && validDungeonIds.has(prefs.exploration.lastDungeonId) ? prefs.exploration.lastDungeonId : null } } }; }
  throw new Error(`Save schema version ${version} is not supported.`);
}
export async function saveGame(data: SaveSnapshot): Promise<string> {
  const savedAt = new Date().toISOString();
  const snapshot: SaveData = JSON.parse(JSON.stringify({ ...data, schemaVersion: CURRENT_SCHEMA_VERSION, savedAt })) as SaveData;
  const resetToken = localStorage.getItem(RESET_TOKEN_KEY);
  await enqueueWrite(async () => {
    const write = async () => {
      if (localStorage.getItem(RESET_TOKEN_KEY) !== resetToken) throw new Error('The save was cancelled because the game was reset in another tab.');
      let guild = snapshot.guild;
      let guildProcessedAtMs = snapshot.guildProcessedAtMs;
      const currentSerialized = localStorage.getItem(KEY);
      if (currentSerialized) {
        try {
          const current = await decodeEnvelope(currentSerialized);
          if (current.guild.revision > guild.revision) {
            guild = current.guild;
            guildProcessedAtMs = current.guildProcessedAtMs ?? guildProcessedAtMs;
          } else if (current.guild.revision === guild.revision && current.guildProcessedAtMs !== null && (guildProcessedAtMs === null || current.guildProcessedAtMs > guildProcessedAtMs)) guildProcessedAtMs = current.guildProcessedAtMs;
        } catch { /* The caller's validated in-memory snapshot remains authoritative if storage is unreadable. */ }
      }
      const equipmentUpgradeRanks = sanitizeEquipmentUpgradeRanks(snapshot.equipmentUpgradeRanks, snapshot.ownedEquipment, EQUIPMENT);
      const validated = v19Schema.parse({ ...snapshot, guild, guildProcessedAtMs, equipmentUpgradeRanks, uiPreferences: snapshot.uiPreferences ?? DEFAULT_UI_PREFERENCES, discoveredTalismanIds: snapshot.discoveredTalismanIds ?? [], schemaVersion: 19, savedAt });
      const encrypted = await encrypt(JSON.stringify(validated));
      const envelope: SaveEnvelope = { schemaVersion: CURRENT_SCHEMA_VERSION, ...encrypted };
      localStorage.setItem(KEY, JSON.stringify(envelope));
    };
    await withWriteLock(write);
  });
  return savedAt;
}
export async function loadGame(): Promise<SaveData | null> { await writeQueue; const raw = localStorage.getItem(KEY); return raw ? decodeEnvelope(raw) : null; }
export async function validateSaveFile(serialized: string): Promise<SaveData> { return decodeEnvelope(serialized); }
export async function getEncryptedSave(): Promise<string> { await writeQueue; const serialized = localStorage.getItem(KEY); if (!serialized) throw new Error('There is no saved game to export yet.'); return serialized; }
export async function deleteSavedGame(): Promise<void> {
  await enqueueWrite(async () => {
    const remove = () => { localStorage.setItem(RESET_TOKEN_KEY, crypto.randomUUID()); localStorage.removeItem(KEY); };
    await withWriteLock(remove);
  });
}
