export interface TransactionResult { ok: boolean; reason?: 'not-enough-gold' | 'already-owned' | 'not-owned' | 'equipped' | 'invalid-quantity'; }
export function resaleValue(price: number): number { return Math.floor(price / 2); }
