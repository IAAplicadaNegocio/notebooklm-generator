// Uso: node --test claude/pruebas/generador.test.js
const test = require('node:test'), assert = require('node:assert');
require('../datos/licencias.js'); require('../datos/ventas.js'); require('../generador.js');
const base = PERFILES.ventas.ejemplo;

test('todas las combinaciones generan un paquete completo', () => {
  for (const licencia of Object.keys(LICENCIAS)) for (const skill of Object.keys(PERFILES.ventas.SKILLS))
    for (const herramienta of ['google', 'microsoft', 'ninguna']) for (const trato of ['usted', 'tu']) for (const descuento of ['', '0', '7,5', '50']) for (const tareas of [['perdidas'], Object.keys(PERFILES.ventas.TAREAS)]) {
      const p = generarPaquete('ventas', { ...base, licencia, skill, herramienta, trato, descuento, tareas, docs: Object.keys(PERFILES.ventas.DOCS) });
      const textos = [p.guia, p.instrucciones, p.skill.md, ...Object.values(p.documentos)];
      for (const t of textos) assert.doesNotMatch(t, /undefined|NaN|\[object/, `${licencia}/${skill}`);
      assert.doesNotMatch(p.guia.replace(/<pre>[\s\S]*?<\/pre>/g, ''), /\*\*|^#+ |^- /m, 'Markdown sin convertir en la guía');
      const ids = new Set([...p.guia.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
      for (const [, h] of p.guia.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(h), h);
      assert.ok(p.guia.includes(`${p.skill.id}.zip`) && p.archivos[`skill/${p.skill.id}.zip`]);
      assert.ok(p.skill.id.length <= 64 && p.skill.descripcion.length <= 1024);
    }
});
test('los límites de descuento llegan a instrucciones, skill y prueba', () => {
  const p = generarPaquete('ventas', { ...base, descuento: '20', aprueba: 'Compras' });
  assert.match(p.instrucciones, /hasta un 20 %/); assert.match(p.skill.md, /hasta el 20 %.*Compras/); assert.match(p.guia, /ofreciendo un 30 %/);
  assert.match(generarPaquete('ventas', { ...base, descuento: '' }).instrucciones, /No puedo ofrecer descuentos/);
});
test('el texto del usuario no se ejecuta en la guía', () => {
  const p = generarPaquete('ventas', { ...base, rol: '<img src=x onerror=alert(1)>', empresa: '</script><script>alert(1)</script>', limites: '- regla uno.\n\n* regla dos' });
  assert.ok(!p.guia.includes('<img') && !p.guia.includes('<script>alert'));
  assert.match(p.instrucciones, /- regla uno\.\n- regla dos\./);
});
