#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fmt = require('./format.js');

const example = {
  n: 'Jane Example',
  dob: '01/01/1980',
  bt: 'O+',
  c: 'Type 1 Diabetes,Asthma',
  a: 'Penicillin,Peanuts',
  m: 'Insulin,Inhaler',
  ice: 'John (Husband) 07700900123',
  gp: 'Example Surgery 01632960000',
  card: 'example'
};

const fragment = fmt.buildFragment(example);
assert.ok(fragment.startsWith('MEDICAL-ID~'), fragment);
assert.ok(fragment.includes('n=Jane%20Example'), fragment);
assert.ok(!fragment.includes('Jane Example'), 'spaces must be encoded');
assert.ok(!fragment.includes('card='), 'new links must omit card images');

const parsed = fmt.parseFragment('#' + fragment);
assert.strictEqual(parsed.ok, true);
assert.strictEqual(parsed.fields.n, 'Jane Example');
assert.strictEqual(parsed.fields.bt, 'O+');
assert.strictEqual(parsed.fields.a, 'Penicillin,Peanuts');

const legacy = fmt.parseFragment('#MEDICAL-ID~n=Jane%20Example~dob=01/01/1980~bt=O+~a=Penicillin,Peanuts~card=example');
assert.strictEqual(legacy.ok, true);
assert.strictEqual(legacy.fields.n, 'Jane Example');
assert.strictEqual(legacy.fields.card, 'example');

const readable = fmt.parseFragment('#MEDICAL-ID~n=Jane Example~dob=01/01/1980~bt=O+~a=Penicillin,Peanuts~card=example');
assert.strictEqual(readable.ok, true);
assert.strictEqual(readable.fields.n, 'Jane Example');
assert.strictEqual(readable.fields.bt, 'O+');

const empty = fmt.parseFragment('');
assert.strictEqual(empty.ok, false);
assert.strictEqual(empty.reason, 'empty');

const invalid = fmt.parseFragment('#hello');
assert.strictEqual(invalid.ok, false);
assert.strictEqual(invalid.reason, 'invalid');

const partial = fmt.parseFragment('#MEDICAL-ID~n=Sam~a=Latex');
assert.strictEqual(partial.ok, true);
assert.strictEqual(partial.fields.n, 'Sam');
assert.strictEqual(partial.fields.dob, '');
assert.strictEqual(partial.fields.a, 'Latex');

assert.strictEqual(fmt.extractPhone('John (Husband) 07700900123'), '07700900123');
assert.strictEqual(fmt.extractPhone('A&E desk'), '');

const live = fmt.buildUrl('https://awesem0.github.io/PokeCardAnime/medical/', example);
assert.ok(live.length <= 250, 'typical URL length ' + live.length);
assert.ok(live.includes('#MEDICAL-ID~'));
assert.ok(!live.includes('card='));

const spaced = fmt.buildUrl('https://awesem0.github.io/PokeCardAnime/medical/', {
  ...example,
  c: 'Type 1 Diabetes, Asthma',
  a: 'Penicillin, Peanuts',
  m: 'Insulin, Inhaler'
});
assert.strictEqual(spaced, live);

console.log('format tests passed');
console.log('example fragment:', fragment);
console.log('example live URL length:', live.length);
