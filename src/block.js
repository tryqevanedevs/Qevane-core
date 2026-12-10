export function normalizeBlock(block) {
  if (!block || typeof block !== 'object') throw new TypeError('Expected block object');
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
