import test from 'node:test';
import assert from 'node:assert/strict';
import { canonical, digest } from '../src/index.js';
test('rejects cycles, sparse arrays and deep objects', () => {
  const cycle = {}; cycle.self = cycle;
  assert.throws(() => canonical(cycle), /Cyclic/);
  assert.throws(() => canonical(Array(2)), /Sparse/);
  let deep = {};
  for (let i = 0; i < 130; i++) deep = { deep };
  assert.throws(() => canonical(deep), /nesting/);
});
test('shared references are not cycles and ordering is stable', () => {
  const node = { z: 2, a: 1 };
  assert.equal(canonical([node, node]), '[{"a":1,"z":2},{"a":1,"z":2}]');
  assert.equal(digest({b:1,a:2}), digest({a:2,b:1}));
});
