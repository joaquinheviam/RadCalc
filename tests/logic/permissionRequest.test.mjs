// Formulario "Solicitar permiso de uso". Ejecutar: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS } from '../../src/i18n/strings.js';
import { EMPTY_REQUEST, validateRequest, buildRequest } from '../../src/utils/permissionRequest.js';

const full = {
  name: 'Ana Pérez, jefa de TI', email: 'ana@hospital.cl', institution: 'Hospital X', country: 'Chile',
  useType: 'hospital', beds: '400', users: '25', commercial: 'no', content: 'TI-RADS', purpose: 'Intranet',
};

test('Permiso: vacío exige todos los campos (camas solo si es hospital)', () => {
  assert.equal(Object.keys(validateRequest(EMPTY_REQUEST)).length, 9);
  assert.deepEqual(validateRequest({ ...full, beds: '' }), { beds: 'required' });
  assert.deepEqual(validateRequest({ ...full, useType: 'company', beds: '' }), {});
});

test('Permiso: valida correo y números', () => {
  assert.deepEqual(validateRequest(full), {});
  assert.deepEqual(validateRequest({ ...full, beds: '0' }), {});
  assert.deepEqual(validateRequest({ ...full, email: 'ana', users: '0', beds: 'muchas', purpose: '  ' }),
    { email: 'invalidEmail', users: 'invalidUsers', beds: 'invalidNumber', purpose: 'required' });
});

for (const lang of ['es', 'en']) {
  test(`Permiso (${lang}): el correo incluye todos los datos`, () => {
    const { subject, body } = buildRequest(full, STRINGS[lang]);
    assert.ok(subject.includes('Hospital X'));
    for (const v of ['Ana Pérez', 'ana@hospital.cl', 'Chile', '400', '25', 'TI-RADS', 'Intranet']) assert.ok(body.includes(v), v);
    assert.ok(!/undefined/.test(subject + body));
    const { wantsPrintMail } = STRINGS[lang].legal, { yes, no } = STRINGS[lang].common;
    assert.ok(body.includes(`${wantsPrintMail}\n${no}`), 'registra el no');
    assert.ok(buildRequest({ ...full, wantsPrint: true }, STRINGS[lang]).body.includes(`${wantsPrintMail}\n${yes}`), 'registra el sí');
    const other = buildRequest({ ...full, useType: 'company' }, STRINGS[lang]).body;
    assert.ok(!other.includes(STRINGS[lang].legal.beds), 'sin camas si no es hospital');
  });
}
