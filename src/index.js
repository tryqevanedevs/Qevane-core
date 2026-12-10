import { createHash } from 'node:crypto';

/** Canonical serialization for the Lens v1 wire format, not RFC 8785. */
export function canonical(value) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return JSON.stringify(value);
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError('Expected finite JSON number');
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return '[' + Array.from(value, canonical).join(',') + ']';
  if (typeof value === 'object' && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)) {
    return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
  }
  throw new TypeError('Expected JSON value');
}
export function digest(value) {
  return createHash('sha256').update(canonical(value), 'utf8').digest('hex');
}
export function normalizeBlock(block) {
  const quantity = (value) => {
    if (typeof value !== 'string' || !/^0x[0-9a-f]+$/i.test(value)) throw new TypeError('Invalid quantity');
    const n = Number(BigInt(value));
    if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('Unsafe quantity');
    return n;
  };
  const hash = (value) => {
    if (typeof value !== 'string' || !/^0x[0-9a-f]{64}$/i.test(value)) throw new TypeError('Invalid hash');
    return value.toLowerCase();
  };
  const number = quantity(block.number);
  const timestamp = quantity(block.timestamp) * 1000;
  if (!Number.isSafeInteger(timestamp) || timestamp > 8640000000000000) throw new RangeError('Invalid timestamp');
  const gasUsed = quantity(block.gasUsed), gasLimit = quantity(block.gasLimit);
  if (!Array.isArray(block.transactions) || gasUsed > gasLimit) throw new TypeError('Invalid block');
  return { number, timestamp, date:new Date(timestamp).toISOString().slice(0,16).replace('T',' '), hash:hash(block.hash), stateRoot:hash(block.stateRoot), receiptsRoot:hash(block.receiptsRoot), transactionCount:block.transactions.length, gasUsed, gasLimit };
}
