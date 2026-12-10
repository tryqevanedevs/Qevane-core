import { createHash } from 'node:crypto';

// Lens v1 canonical JSON. Deliberately not an RFC 8785 implementation.
export function canonical(value) {
  const active = new Set();
  function visit(v, depth) {
    if (depth > 128) throw new RangeError('JSON nesting limit exceeded');
    if (v === null || typeof v === 'string' || typeof v === 'boolean') return JSON.stringify(v);
    if (typeof v === 'number') {
      if (!Number.isFinite(v)) throw new TypeError('Expected finite JSON number');
      return JSON.stringify(v);
    }
    if (typeof v !== 'object') throw new TypeError('Expected JSON value');
    if (active.has(v)) throw new TypeError('Cyclic JSON value');
    active.add(v);
    try {
      if (Array.isArray(v)) {
        const parts = [];
        for (let i = 0; i < v.length; i++) {
          if (!Object.hasOwn(v, i)) throw new TypeError('Sparse JSON array');
          parts.push(visit(v[i], depth + 1));
        }
        return '[' + parts.join(',') + ']';
      }
      if (Object.getPrototypeOf(v) !== Object.prototype && Object.getPrototypeOf(v) !== null) throw new TypeError('Expected plain JSON object');
      return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + visit(v[k], depth + 1)).join(',') + '}';
    } finally {
      active.delete(v);
    }
  }
  return visit(value, 0);
}

export function digest(value) {
  return createHash('sha256').update(canonical(value), 'utf8').digest('hex');
}
