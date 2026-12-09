import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AGENDA_PERSONAGENS, AGENDA_SEMANAL, getAgendaEmulatedImage } from '../src/data';

// Regra do Omar (09/12/2026): agenda sempre genérica — presença de personagens,
// sem especificar quais personagens e sem datas. Vale também para o pub.
const NOMES_PROIBIDOS = /m[aá]rio|sonic|pateta|barbie|woody|buzz|pernalonga|senna|marshall|chase|aranha|esponja|ramon|hil[aá]rio|luiz fernando/i;
for (const item of [...AGENDA_PERSONAGENS, ...AGENDA_SEMANAL]) {
  assert.equal(item.dateBadge, undefined, `Sem datas na agenda: ${item.title}`);
  assert.doesNotMatch(`${item.title} ${item.subtitle}`, NOMES_PROIBIDOS, `Agenda genérica: ${item.title}`);
  assert.equal(getAgendaEmulatedImage(item), item.image, `Imagem de ${item.title}`);
  if (item.image.startsWith('/')) assert(fs.existsSync(`public${item.image}`));
}
assert.deepEqual(AGENDA_PERSONAGENS.map(({ day, title }) => ({ day, title })), [
  { day: 'SEXTA', title: 'PRESENÇA DE PERSONAGENS' },
  { day: 'SÁBADO', title: 'PRESENÇA DE PERSONAGENS' },
  { day: 'DOMINGO', title: 'PRESENÇA DE PERSONAGENS' },
]);
for (const item of AGENDA_PERSONAGENS) assert.match(item.location!, /Alfredo Brunetti, 631/);
for (const item of AGENDA_SEMANAL) assert.match(item.location!, /Eugênio Krause, 3045/);
console.log('Agenda checks passed: agenda genérica, sem personagens especificados e sem datas (inclusive pub).');
