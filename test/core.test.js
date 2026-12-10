import test from 'node:test';
import assert from 'node:assert/strict';
import { canonical, digest, normalizeBlock } from '../src/index.js';
test('sorts nested keys and hashes consistently',()=>{
  assert.equal(canonical({b:[{z:0,a:true}],a:null}), '{"a":null,"b":[{"a":true,"z":0}]}');
  assert.equal(digest({a:1,b:2}),digest({b:2,a:1}));
  assert.notEqual(digest({a:1}),digest({a:2}));
});
test('rejects unsupported JSON',()=>{assert.throws(()=>canonical(NaN));assert.throws(()=>canonical(undefined));});
test('normalizes read-only block observation',()=>{
  const h='0x'+'a'.repeat(64);
  const b=normalizeBlock({number:'0x2a',timestamp:'0x10',gasUsed:'0x1',gasLimit:'0x2',transactions:[h],hash:h,stateRoot:h,receiptsRoot:h});
  assert.equal(b.number,42);assert.equal(b.timestamp,16000);assert.equal(b.transactionCount,1);
  assert.throws(()=>normalizeBlock({number:'invalid'}));
});
