import { z } from 'zod';
import { decrypt, encrypt } from '../encryption/encryptionService';
import type { Inventory } from '../../game/models/item';
import type { OwnedEquipment } from '../../game/models/player';

const KEY = 'dungeonrise-save';
export interface SaveData { schemaVersion: number; savedAt: string; gold: number; totalXp: number; inventory: Inventory; consumables: Inventory; ownedEquipment: OwnedEquipment[]; equippedWeaponId: string; equippedArmorId: string; completedDungeonIds: string[]; level: number; availableTalentPoints: number; unlockedTalents: string[]; }
export interface SaveEnvelope { schemaVersion: number; iv: string; ciphertext: string; }
const schema = z.object({ schemaVersion: z.number().int().positive(), savedAt: z.string(), gold: z.number().nonnegative(), totalXp: z.number().nonnegative(), inventory: z.array(z.object({ itemId: z.string(), quantity: z.number().int().positive() })), consumables: z.array(z.object({ itemId: z.string(), quantity: z.number().int().positive() })).default([]), ownedEquipment: z.array(z.object({ itemId: z.string(), purchasePrice: z.number().nullable() })), equippedWeaponId: z.string(), equippedArmorId: z.string(), completedDungeonIds: z.array(z.string()), level: z.number().int().positive(), availableTalentPoints: z.number().int().nonnegative(), unlockedTalents: z.array(z.string()).default([]) });
let writeQueue: Promise<void> = Promise.resolve();
export async function saveGame(data: Omit<SaveData, 'schemaVersion' | 'savedAt'>): Promise<void> { const snapshot: SaveData = { ...data, schemaVersion: 1, savedAt: new Date().toISOString() }; schema.parse(snapshot); const encrypted = await encrypt(JSON.stringify(snapshot)); const envelope: SaveEnvelope = { schemaVersion: 1, ...encrypted }; const serialized = JSON.stringify(envelope); writeQueue = writeQueue.then(() => { localStorage.setItem(KEY, serialized); }); await writeQueue; }
export async function loadGame(): Promise<SaveData | null> { const raw = localStorage.getItem(KEY); if (!raw) return null; const envelope = z.object({ schemaVersion: z.literal(1), iv: z.string(), ciphertext: z.string() }).parse(JSON.parse(raw)); return schema.parse(JSON.parse(await decrypt(envelope))); }
