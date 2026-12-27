import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const mem = new Map();
globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const { heeftAllergeen, allergieLabel } = await import('../js/profiel.js');
const { db, exporteer, importeer } = await import('../js/opslag.js');
const { leesJson, zetSleutel } = await import('../js/claude.js');
const recepten = JSON.parse(readFileSync(new URL('../data/recepten.json', import.meta.url)));
const r = (title, ...n) => ({ title, ing: n.map(x => ({ n: x })) });

test('allergie herkent het allergeen, ook verwerkt', () => {
  for (const x of [r('Taart', 'Appelmoes'), r('Appeltaart'), r('Salade', 'Goudrenetten'), r('Saus', 'Appelazijn')])
    assert.ok(heeftAllergeen('appel, kers', x), x.title);
  assert.ok(heeftAllergeen('noten', r('Yoghurt', 'Walnoten')));
  assert.ok(heeftAllergeen('noten', r('Toast', 'Groene pesto')));
  assert.ok(heeftAllergeen('ei', r('Broodje met ei')));
});
test('allergie negeert woorden die er alleen op lijken', () => {
  for (const x of [r('Stamppot', 'Aardappel'), r('Salade', 'Sinaasappel', 'Tuinkers', 'Cherrytomaten')]) assert.equal(heeftAllergeen('appel, kers', x), false);
  assert.equal(heeftAllergeen('ei', r('Prei', 'Prei')), false);
  assert.equal(heeftAllergeen('', r('Appeltaart')), false);
});
test('label', () => {
  assert.equal(allergieLabel('Appel, kers'), 'appel of kers');
  assert.equal(allergieLabel(''), '');
});
test('recepten zijn compleet', () => {
  assert.ok(Object.keys(recepten).length >= 80);
  for (const [id, x] of Object.entries(recepten)) {
    assert.match(id, /^[\w-]+$/);
    assert.ok(x.title, id);
    assert.ok(!x.url || x.url.startsWith('https://'), id);
    assert.ok(Array.isArray(x.ing), id);
  }
});
test('gedeeld menu bevat geen gezondheid, profiel of sleutel', async () => {
  await db.doc('pa/hypo_1').set({ t: 'hypo', at: 1 });
  await db.doc('config/profiel').set({ naamA: 'X' });
  await db.doc('plan/2030-01-01').set({ r: 'a', alt: [] });
  zetSleutel('sk-ant-geheim');
  const menu = exporteer('menu');
  assert.deepEqual(
    Object.keys(menu.data).filter(k => ['pa', 'pb', 'config'].includes(k)),
    [],
  );
  assert.ok(menu.data.plan['2030-01-01']);
  const alles = JSON.stringify(exporteer('alles'));
  assert.ok(alles.includes('hypo_1'));
  assert.ok(!alles.includes('sk-ant-geheim'));
});
test('importeren voegt samen en is ongedaan te maken', () => {
  const terug = importeer({ app: 'eten-en-bewegen', versie: 1, data: { plan: { '2030-01-02': { r: '<b>x', alt: [] } }, onbekend: { a: {} } } });
  assert.deepEqual(Object.keys(exporteer('menu').data.plan), ['2030-01-01', '2030-01-02']);
  assert.equal(exporteer('menu').data.plan['2030-01-02'].r, 'bx');
  terug();
  assert.deepEqual(Object.keys(exporteer('menu').data.plan), ['2030-01-01']);
  assert.throws(() => importeer({ foo: 1 }), /^Error: Dit is geen bestand/);
});
test('leesJson', () => {
  assert.deepEqual(leesJson('Hier: ```json\n{"a":{"b":1}}\n```'), { a: { b: 1 } });
  assert.throws(() => leesJson('niets'));
});
test('service worker cachet alleen bestaande bestanden', () => {
  const lijst = readFileSync(new URL('../sw.js', import.meta.url), 'utf8')
    .match(/BESTANDEN = \[(.*?)\]/s)[1]
    .match(/'([^']+)'/g)
    .map(x => x.slice(1, -1));
  for (const f of lijst) assert.ok(existsSync(new URL('../' + f, import.meta.url)), f);
});
