import { z } from 'zod';
import { decrypt, encrypt } from '../encryption/encryptionService';
import type { ActiveExpeditionSave } from '../../game/models/dungeon';
import type { CombatSpeed } from '../../game/models/combat';
import type { Inventory } from '../../game/models/item';
import type { OwnedEquipment } from '../../game/models/player';

const KEY = 'dungeonrise-save';
const CURRENT_SCHEMA_VERSION = 4;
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
const v1Schema = z.object({ schemaVersion: z.literal(1), ...legacySaveFields });
const v2Schema = z.object({ schemaVersion: z.literal(2), ...legacySaveFields, activeExpedition: activeExpeditionSchema.nullable().default(null) });
const v3Schema = z.object({ schemaVersion: z.literal(3), ...legacySaveFields, activeExpedition: activeExpeditionSchema.nullable().default(null), combatSpeed: combatSpeedSchema });
const v4Schema = z.object({ schemaVersion: z.literal(CURRENT_SCHEMA_VERSION), ...saveFields, activeExpedition: activeExpeditionSchema.nullable().default(null) });
const envelopeSchema = z.object({ schemaVersion: z.number().int().positive(), iv: z.string(), ciphertext: z.string() });
export interface SaveData {
  schemaVersion: number; savedAt: string; gold: number; totalXp: number; inventory: Inventory; consumables: Inventory;
  ownedEquipment: OwnedEquipment[]; equippedWeaponId: string; equippedArmorId: string; completedDungeonIds: string[];
  level: number; availableTalentPoints: number; unlockedTalents: string[]; activeExpedition: ActiveExpeditionSave | null; combatSpeed: CombatSpeed;
}
export type SaveSnapshot = Omit<SaveData, 'schemaVersion' | 'savedAt'>;
export interface SaveEnvelope { schemaVersion: number; iv: string; ciphertext: string; }
let writeQueue: Promise<void> = Promise.resolve();
function enqueueWrite<T>(operation: () => Promise<T> | T): Promise<T> { const result = writeQueue.then(operation); writeQueue = result.then(() => undefined, () => undefined); return result; }
function refundOldTalents(previous: Omit<SaveData, 'schemaVersion' | 'combatSpeed'> & { schemaVersion: number; combatSpeed?: CombatSpeed }): SaveData {
  return { ...previous, schemaVersion: CURRENT_SCHEMA_VERSION, combatSpeed: previous.combatSpeed ?? 1, availableTalentPoints: Math.max(0, previous.level - 1), unlockedTalents: [], activeExpedition: null };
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
  if (version === 1) { const result = v1Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 1 save failed validation and cannot be loaded.'); return refundOldTalents({ ...result.data, activeExpedition: null }); }
  if (version === 2) { const result = v2Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 2 save failed validation and cannot be loaded.'); return refundOldTalents(result.data); }
  if (version === 3) { const result = v3Schema.safeParse(payloadJson); if (!result.success) throw new Error('The version 3 save failed validation and cannot be loaded.'); return { ...result.data, schemaVersion: CURRENT_SCHEMA_VERSION }; }
  if (version === CURRENT_SCHEMA_VERSION) { const result = v4Schema.safeParse(payloadJson); if (!result.success) throw new Error('The save failed validation and cannot be loaded.'); return result.data; }
  throw new Error(`Save schema version ${version} is not supported.`);
}
export async function saveGame(data: SaveSnapshot): Promise<string> {
  const savedAt = new Date().toISOString(); const snapshot = { ...data, schemaVersion: CURRENT_SCHEMA_VERSION, savedAt };
  await enqueueWrite(async () => { const validated = v4Schema.parse(snapshot); const encrypted = await encrypt(JSON.stringify(validated)); const envelope: SaveEnvelope = { schemaVersion: CURRENT_SCHEMA_VERSION, ...encrypted }; localStorage.setItem(KEY, JSON.stringify(envelope)); });
  return savedAt;
}
export async function loadGame(): Promise<SaveData | null> { await writeQueue; const raw = localStorage.getItem(KEY); return raw ? decodeEnvelope(raw) : null; }
export async function validateSaveFile(serialized: string): Promise<SaveData> { return decodeEnvelope(serialized); }
export async function getEncryptedSave(): Promise<string> { await writeQueue; const serialized = localStorage.getItem(KEY); if (!serialized) throw new Error('There is no saved game to export yet.'); return serialized; }
export async function deleteSavedGame(): Promise<void> { await enqueueWrite(() => localStorage.removeItem(KEY)); }
