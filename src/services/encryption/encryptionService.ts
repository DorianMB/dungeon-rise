const APPLICATION_KEY = 'Dungeonrise local save key v1';
const encoder = new TextEncoder();
const decoder = new TextDecoder();
async function key(): Promise<CryptoKey> { const material = await crypto.subtle.digest('SHA-256', encoder.encode(APPLICATION_KEY)); return crypto.subtle.importKey('raw', material, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']); }
export async function encrypt(plainText: string): Promise<{ iv: string; ciphertext: string }> { const iv = crypto.getRandomValues(new Uint8Array(12)); const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, await key(), encoder.encode(plainText)); return { iv: bytesToBase64(iv), ciphertext: bytesToBase64(new Uint8Array(data)) }; }
export async function decrypt(envelope: { iv: string; ciphertext: string }): Promise<string> { const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: base64ToBytes(envelope.iv) as BufferSource }, await key(), base64ToBytes(envelope.ciphertext) as BufferSource); return decoder.decode(plain); }
function bytesToBase64(bytes: Uint8Array): string { let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte); return btoa(binary); }
function base64ToBytes(value: string): Uint8Array { const binary = atob(value); return Uint8Array.from(binary, (char) => char.charCodeAt(0)); }
