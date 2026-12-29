// Uso: node --test calculadora/pruebas/motor.test.js
const test = require('node:test'), assert = require('node:assert');
const { TIPOS, calcular, partidas } = require('../motor.js');
const cerca = (a, b, m = .5) => assert.ok(Math.abs(a - b) <= m, `${a} ≠ ${b}`);
const cero = (tipo) => Object.fromEntries(partidas(tipo).map((p) => [p.id, 0]));
const limpio = { implantacion: 0, arranque: 0, adopcion: 100, conversion: 100, subida: 0, imprevistos: 0, erosion: 0, tasa: 0, anos: 1, espera: 6 };

test('caso calculado a mano: sin costes ocultos ni descuentos', () => {
  // Pierde 1.000/mes, evita 50 % = 500/mes; cuesta 1.200 + 100/mes. En 12 meses: 6.000 - 2.400.
  const r = calcular('software', { ...limpio, gasto: 1000, evita: 50, precio: 1200, cuota: 100 }, cero('software'));
  const b = r.escenarios.base;
  cerca(b.beneficio, 6000); cerca(b.coste, 2400); cerca(b.roi, 150); assert.equal(b.recupera, 3); cerca(b.van, 3600);
  cerca(r.coi, 1800); // vale 3.600 en 12 meses, 300 al mes; esperar 6
  cerca(r.equilibrio, 20, .01); // 2.400 / 12.000
});
test('el VAN descuenta con la tasa mensual equivalente a la anual', () => {
  const r = calcular('software', { ...limpio, tasa: 10, anos: 5, gasto: 10000, evita: 100, precio: 100000 }, cero('software'));
  const i = 1.1 ** (1 / 12) - 1, esperado = -100000 / (1 + i) + 10000 * (1 - (1 + i) ** -60) / i;
  cerca(r.escenarios.base.van, esperado);
});
test('arranque, adopción, conversión y erosión reducen el beneficio', () => {
  const con = (x) => calcular('servicio', { ...limpio, anos: 2, horas: 100, costeHora: 10, evita: 100, precio: 1, ...x }, cero('servicio')).escenarios.base;
  cerca(con({}).beneficio, 24000); cerca(con({ adopcion: 50 }).beneficio, 12000); cerca(con({ conversion: 25 }).beneficio, 6000); cerca(con({ conversion: 25 }).libre, 18000);
  cerca(con({ erosion: 50 }).beneficio, 18000); cerca(con({ arranque: 4 }).beneficio, 22500); cerca(con({ implantacion: 4 }).beneficio, 20000);
});
test('si no compensa, no hay coste de inacción', () => {
  const r = calcular('software', { gasto: 100, evita: 50, precio: 50000, cuota: 1000, usuarios: 10, costeHora: 20 });
  assert.equal(r.veredicto, 'no'); assert.equal(r.coi, null); assert.equal(r.equilibrio, null);
});
test('escenarios ordenados y sin valores rotos en los tres ejemplos', () => {
  for (const [k, t] of Object.entries(TIPOS)) {
    const r = calcular(k, t.ejemplo), e = r.escenarios;
    assert.ok(e.prudente.van < e.base.van && e.base.van < e.favorable.van, k);
    assert.ok(r.tipica.roi > e.base.roi, k);
    assert.doesNotMatch(JSON.stringify(r), /NaN|Infinity/);
    if (process.env.VER) console.log(k, Object.entries(e).map(([n, x]) => `${n}: ROI ${x.roi.toFixed(0)} rec ${x.recupera} VAN ${x.van.toFixed(0)} coste ${x.coste.toFixed(0)}`), 'coi', r.coi, 'eq', r.equilibrio, 'tip', r.tipica.roi, r.alertas);
  }
});
test('datos vacíos o absurdos no rompen el cálculo', () => {
  for (const k of Object.keys(TIPOS)) for (const x of [{}, { precio: -5, evita: 900, anos: 99, espera: 999, implantacion: 500 }]) assert.doesNotMatch(JSON.stringify(calcular(k, x)), /NaN|Infinity/);
  assert.equal(calcular('software', {}).veredicto, 'faltan');
});
test('coincide con un recálculo independiente hecho en Python a partir de la especificación', () => {
  const C = require('../casos.js'), antes = { clinicas: { margenVenta: 45 }, fabrica: { paradas: 14 } }, con50 = (k) => calcular(C[k].tipo, { ...C[k].v, ...antes[k], conversion: 50 });
  const [a, b, d] = ['clinicas', 'fabrica', 'distribuidora'].map(con50);
  cerca(a.escenarios.base.van, 30599, 1); cerca(a.escenarios.base.coste, 43334, 1); cerca(a.equilibrio, 22, .1); cerca(a.coi, 5700, 60);
  cerca(b.escenarios.base.van, 16533, 1); cerca(b.escenarios.base.coste, 246964, 1); cerca(b.equilibrio, 55.7, .1); cerca(b.coi, 4000, 60);
  cerca(d.escenarios.base.van, -85602, 1); assert.equal(d.equilibrio, null);
});
test('el coste de inacción nunca supera el valor del proyecto', () => {
  for (const [k, t] of Object.entries(TIPOS)) for (const espera of [1, 6, 12, 36]) { const r = calcular(k, { ...t.ejemplo, espera }); if (r.coi !== null) assert.ok(r.coi <= r.escenarios.base.van + .01); }
});
test('renting: los costes salen del valor del equipo y no hay reventa', () => {
  const x = { ...TIPOS.equipo.ejemplo, precio: 0, cuota: 2700 };
  assert.equal(calcular('equipo', x).veredicto, 'faltan');
  const r = calcular('equipo', { ...x, valorEquipo: 160000 }); cerca(r.c.instalacion, 16000); assert.equal(r.c.residual, 0);
});
test('cada caso enseña un veredicto distinto y su cambio hace lo que promete', () => {
  const C = require('../casos.js'), ver = (k, x) => calcular(C[k].tipo, { ...C[k].v, ...x }).veredicto;
  assert.deepEqual(Object.keys(C).map((k) => [ver(k), ver(k, C[k].prueba[1])]), [['si', 'depende'], ['dudoso', 'no'], ['no', 'dudoso']]);
});
test('la simulación es estable y confirmar datos reduce la variación', () => {
  for (const [k, t] of Object.entries(TIPOS)) {
    const a = calcular(k, t.ejemplo).sim, b = calcular(k, t.ejemplo).sim; assert.deepEqual(a, b);
    const ok = Object.fromEntries(['horas', 'errores', 'ventas', 'paradas', 'gasto', 'evita', 'implantacion', 'precio'].map((x) => [x, true])), c = calcular(k, t.ejemplo, {}, ok).sim;
    assert.ok(c.alto - c.bajo < a.alto - a.bajo, k); assert.ok(a.bajo < a.roi && a.roi < a.alto);
  }
});
test('un importe escrito por el usuario sustituye a la estimación', () => {
  const r = calcular('software', TIPOS.software.ejemplo, { integracion: 1, formacion: 0 });
  assert.equal(r.c.integracion, 1); assert.equal(r.c.formacion, 0); assert.equal(r.estimado, r.totalPartidas - 2);
});
