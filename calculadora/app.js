(() => {
const { TIPOS, VECES, GENERALES, partidas, calcular } = MOTOR;
const $ = (s) => document.querySelector(s), CLAVE = 'calculadora-roi-coi-v1';

/* ---------- Números en formato español ---------- */
const nf = (d) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: d, useGrouping: 'always' });
const euros = (n) => `${nf(0).format(Math.round(n) || 0)}\u00a0€`;
const pct = (n) => `${nf(0).format(Math.round(n) || 0)}\u00a0%`;
function leerNumero(t) {
  let s = String(t).replace(/[\s€%]/g, '');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d*\.?\d+$|^\d+\.$/.test(s) ? Number(s) : NaN;
}
const escribir = (n) => n === null || n === undefined ? '' : nf(2).format(n);

/* ---------- Estado ---------- */
const nuevo = (tipo = 'software') => ({ tipo, modo: 'rapido', ejemplo: true, caso: null, voto: null, cliente: '', v: { ...TIPOS[tipo].ejemplo }, editados: {}, ok: {} });
let e = nuevo();
try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && TIPOS[g.tipo] && g.v && g.editados && g.ok) e = { ...nuevo(g.tipo), ...g }; } catch {}
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch {} };

/* ---------- Formulario ---------- */
const PROBLEMA = [
  { id: 'horas', texto: 'Tiempo perdido', pregunta: '¿Cuántas horas dedica el equipo a esto cada mes?', campos: [['horas', 'Horas', 'h/mes']] },
  { id: 'errores', texto: 'Errores', pregunta: '¿Cuántos hay al mes y qué cuesta resolver cada uno?', campos: [['errores', 'Errores', 'al mes'], ['costeError', 'Coste de cada uno', '€']] },
  { id: 'ventas', texto: 'Ventas perdidas', pregunta: '¿Cuántas se pierden del todo y podríais atender? Usa el margen, no la facturación.', campos: [['ventas', 'Operaciones', 'al mes'], ['margenVenta', 'Margen de cada una', '€']] },
  { id: 'paradas', texto: 'Paradas', pregunta: '¿Cuántas horas se para la actividad? Coste sin los sueldos que ya hayas contado.', campos: [['paradas', 'Horas paradas', 'h/mes'], ['costeParada', 'Coste por hora', '€']] },
  { id: 'gasto', texto: 'Gasto evitable', pregunta: '¿Qué pagáis por culpa del problema? Horas extra, urgencias, sanciones…', campos: [['gasto', 'Importe', '€/mes']] },
  { id: 'sustituye', texto: 'Lo que dejaría de pagar', pregunta: '¿Qué herramienta o contrato actual se cancelaría?', campos: [['sustituye', 'Importe', '€/mes']], completo: true },
  { id: 'ingresos', texto: 'Margen de ventas nuevas', pregunta: '¿Qué margen adicional aportaría? Sé prudente.', campos: [['ingresos', 'Margen', '€/mes']], completo: true },
];
const SOLUCION = () => [
  { id: 'precio', texto: TIPOS[e.tipo].precio, pregunta: 'De tu oferta.', campos: [['precio', 'Pago único', '€']] },
  { id: 'cuota', texto: TIPOS[e.tipo].cuota, pregunta: 'De tu oferta. Cero si no hay.', campos: [['cuota', 'Cada mes', '€']] },
  ...(e.tipo === 'equipo' ? [{ id: 'valorEquipo', texto: 'Valor del equipo, solo si es renting', pregunta: 'Sirve para estimar instalación, energía y seguro. Con compra, déjalo vacío.', campos: [['valorEquipo', 'Valor', '€']], sinEstado: true }] : []),
  { id: 'evita', texto: 'Parte del problema que evita', pregunta: 'Apóyate en un caso real. Casi nunca es el 100 %.', campos: [['evita', 'Reducción', '%']] },
  { id: 'implantacion', texto: 'Meses hasta que funciona', pregunta: 'Desde la firma hasta el primer uso real.', campos: [['implantacion', 'Meses', 'meses']] },
  { id: 'anos', texto: 'Años que se usará', pregunta: 'De 1 a 10. Hasta que toque cambiarlo o renegociarlo. Influye mucho: no lo alargues para que salga mejor.', campos: [['anos', 'Años', 'años']], sinEstado: true },
  { id: 'usuarios', texto: 'Personas afectadas', pregunta: '¿Cuántas personas tendrán que aprender a trabajar de otra forma?', campos: [['usuarios', 'Personas', '']] },
  { id: 'costeHora', texto: 'Coste por hora del equipo', pregunta: 'Con seguridad social, no el salario neto.', campos: [['costeHora', 'Coste', '€/h']] },
  { id: 'espera', texto: 'Si no decide ahora, ¿cuánto esperará?', pregunta: 'Para calcular el coste de inacción.', campos: [['espera', 'Meses', 'meses']], sinEstado: true },
];
const SUPUESTOS = [
  ['adopcion', 'Personas que la usarán de verdad', '%'], ['arranque', 'Meses hasta el rendimiento pleno, ya en uso', 'meses'],
  ['conversion', 'Horas ahorradas que se convierten en dinero', '%'], ['imprevistos', 'Margen para imprevistos', '%'],
  ['subida', 'Subida anual de precios', '%'], ['erosion', 'Efecto que se pierde cada año', '%'],
  ['crecimiento', 'Crecimiento anual del problema', '%'], ['tasa', 'Coste anual del dinero (tasa de descuento)', '%'],
];
const deBase = (k) => k in TIPOS[e.tipo].supuestos ? TIPOS[e.tipo].supuestos[k] : GENERALES[k];
const valor = (k) => e.v[k] ?? deBase(k);
const entrada = (k, unidad, val, extra = '') => `<span class="con"><input id="c-${k}" data-k="${k}" inputmode="decimal" maxlength="14" value="${escribir(val)}" ${extra}><em>${unidad}</em></span>`;
const fila = (f) => `<div class="fila"${f.completo ? ' data-completo' : ''}><b>${f.texto}</b><span class="pregunta">${f.pregunta}</span><div class="campos">${f.campos.map(([k, t, u]) => `<label for="c-${k}">${t}${entrada(k, u, valor(k))}</label>`).join('')}${f.sinEstado ? '' : `<button type="button" class="estado" data-ok="${f.id}" aria-pressed="${!!e.ok[f.id]}" aria-label="${f.texto}: dato confirmado">${e.ok[f.id] ? 'Confirmado' : 'Por confirmar'}</button>`}</div></div>`;

function pintarFormulario() {
  $('#tipos').innerHTML = Object.entries(TIPOS).map(([k, t]) => `<label><input type="radio" name="tipo" value="${k}"${k === e.tipo ? ' checked' : ''}><span>${t.nombre}</span></label>`).join('');
  document.querySelector(`[name=modo][value=${e.modo}]`).checked = true;
  $('#cliente').value = e.cliente; $('#avisoEjemplo').hidden = !e.ejemplo; $('#avisoEjemplo').firstChild.textContent = e.caso ? 'Estos son los datos del caso. ' : 'Estás viendo un ejemplo con datos ficticios. ';
  $('#problema').innerHTML = PROBLEMA.map(fila).join('');
  $('#solucion').innerHTML = SOLUCION().map(fila).join('');
  $('#supuestos').innerHTML = SUPUESTOS.map(([k, t, u]) => `<div class="coste"><label for="c-${k}">${t}</label>${entrada(k, u, valor(k))}</div>`).join('');
  pintarOcultos(true); modo();
}
function pintarOcultos(rehacer) {
  const r = calcular(e.tipo, e.v, e.editados), t = TIPOS[e.tipo], completo = e.modo === 'completo';
  const grupo = (titulo, lista, u) => `<h3>${titulo}</h3>` + lista.map((p) => {
    const ed = typeof e.editados[p.id] === 'number';
    return `<div class="coste${ed ? ' editado' : ''}"><label for="p-${p.id}">${p.texto}<small>${ed ? 'Dato tuyo. Bórralo para volver a la estimación' : `Estimado: ${p.porque}`}</small></label>${completo ? `<span class="con"><input id="p-${p.id}" data-p="${p.id}" inputmode="decimal" maxlength="14" value="${ed ? escribir(e.editados[p.id]) : ''}" placeholder="${escribir(Math.round(r.c[p.id]))}"><em>${u}</em></span>` : `<strong>${euros(r.c[p.id])}</strong>`}</div>`;
  }).join('');
  if (rehacer || !completo) $('#ocultos').innerHTML = grupo('Al empezar', t.iniciales, '€') + grupo('Cada mes', t.mensuales, '€/mes') + grupo('Al terminar', [t.salida, ...(t.residual ? [t.residual] : [])], '€');
  else partidas(e.tipo).forEach((p) => { const i = document.getElementById(`p-${p.id}`), ed = typeof e.editados[p.id] === 'number'; i.placeholder = escribir(Math.round(r.c[p.id])); i.closest('.coste').classList.toggle('editado', ed); i.closest('.coste').querySelector('small').textContent = ed ? 'Dato tuyo. Bórralo para volver a la estimación' : `Estimado: ${p.porque}`; });
  $('#ayudaCostes').textContent = completo ? 'Escribe el importe real cuando lo tengas. Si dejas el campo vacío, se usa la estimación.' : 'Estimados a partir de tus datos. Cambia a «Completo» para ajustarlos.';
}
const modo = () => document.querySelectorAll('[data-completo]').forEach((x) => { x.hidden = e.modo !== 'completo'; });

/* ---------- Resultado ---------- */
const meses = (m) => m === null ? 'Nunca' : m < 24 ? `${m} ${m === 1 ? 'mes' : 'meses'}` : `${nf(1).format(m / 12)} años`;
const TITULOS = { faltan: 'Faltan datos', si: 'Compensa, incluso en el caso prudente', depende: 'Compensa, pero con riesgo', dudoso: 'Solo compensa si todo sale bien', no: 'No compensa con estos datos' };
function explicacion(r) {
  const b = r.escenarios.base, eq = r.equilibrio;
  if (r.veredicto === 'faltan') return e.tipo === 'equipo' && r.v.cuota > 0 && !r.v.precio && !r.v.valorEquipo ? 'Si es renting, indica también el valor del equipo.' : 'Indica al menos una pérdida y el precio de la solución.';
  if (r.veredicto === 'no' && b.neto > 0) return `Se recupera el dinero, pero rinde menos que el ${pct(r.v.tasa)} anual que se le exige. Tendría que evitar al menos el ${pct(Math.ceil(eq))} del problema.`;
  if (r.veredicto === 'no') return eq === null ? 'Ni evitando todo el problema se recupera la inversión. Revisa el alcance o el precio.' : `Tendría que evitar al menos el ${pct(Math.ceil(eq))} del problema, y has puesto el ${pct(r.v.evita)}.`;
  if (r.veredicto === 'dudoso') return `Sobre el papel gana ${euros(b.neto)} en ${r.v.anos} ${r.v.anos === 1 ? 'año' : 'años'}, pero en más de la mitad de las simulaciones no compensa. Confirma los datos antes de decidir.`;
  if (r.veredicto === 'depende') return `Gana ${euros(b.neto)} en ${r.v.anos} ${r.v.anos === 1 ? 'año' : 'años'} si todo va como esperas. Si hay más coste, retraso y menos uso, se pierde dinero.`;
  return `Gana ${euros(b.neto)} en ${r.v.anos} ${r.v.anos === 1 ? 'año' : 'años'} y sigue siendo rentable aunque haya más coste, retraso y menos uso.`;
}
function confirmados() {
  const visibles = [...PROBLEMA.filter((f) => f.campos.some(([k]) => valor(k) > 0)), ...SOLUCION().filter((f) => !f.sinEstado)];
  return [visibles.filter((f) => e.ok[f.id]).length, visibles.length];
}
function frecuencia(p) {
  if (p < .01) return 'Casi nunca sale mal';
  if (p > .99) return 'Casi siempre sale mal';
  if (p < .05) return 'Sale mal menos de 1 de cada 10 veces';
  if (p >= .95) return 'Sale mal más de 9 de cada 10 veces';
  return `Sale mal ${Math.round(p * 10)} de cada 10 veces`;
}
let ultimo = null;
function pintarResultado() {
  const r = ultimo = calcular(e.tipo, e.v, e.editados, e.ok), { prudente: p, base: b, favorable: f } = r.escenarios, caja = $('#resultado');
  const [ok, total] = confirmados(), anos = `${r.v.anos} ${r.v.anos === 1 ? 'año' : 'años'}`;
  const tapado = CASOS[e.caso] && !e.voto;
  $('#mini').textContent = tapado ? 'Decide primero si comprarías' : r.veredicto === 'faltan' ? TITULOS.faltan : `ROI ${pct(r.escenarios.base.roi ?? 0)} · ${frecuencia(r.sim.mal).replace(' veces', '')}`;
  document.querySelector('.resumenMovil a').hidden = !!tapado;
  if (tapado) { caja.innerHTML = '<div class="tapado"><h2>Resultado oculto</h2><p>Responde arriba si comprarías y lo verás.</p></div>'; return; }
  if (r.veredicto === 'faltan') { caja.innerHTML = `<div class="veredicto"><h2>${TITULOS.faltan}</h2><p>${explicacion(r)}</p></div>`; return; }
  const n = (x, fmt) => x === null ? '—' : `<span class="${x < 0 ? 'neg' : ''}">${fmt(x)}</span>`;
  const linea = (t, k, fmt) => `<tr><th scope="row">${t}</th>${[p, b, f].map((x) => `<td>${fmt === meses ? meses(x[k]) : n(x[k], fmt)}</td>`).join('')}</tr>`;
  const mayor = Math.max(...r.riesgo.map((x) => x.cae), 1);
  const abierto = caja.querySelector('#desglose')?.open, scroll = caja.scrollTop;
  const coi = r.coi === null ? ['No aplica', 'Si no compensa comprar, esperar no cuesta dinero'] : r.v.espera === 0 ? ['0 €', 'Has indicado que decide ahora'] : r.coi < 1 ? ['0 €', 'Con estos datos, esperar no le perjudica'] : [euros(r.coi), `Lo que deja de ganar si espera ${r.v.espera} ${r.v.espera === 1 ? 'mes' : 'meses'}, ya restado lo que cuesta la solución`];
  const t = TIPOS[e.tipo], suma = (l) => l.reduce((s, x) => s + r.c[x.id], 0);
  caja.innerHTML = `
  <div class="soloImpreso"><h1 id="tituloImpreso"></h1></div>
  <div class="veredicto ${r.veredicto}" role="status"><h2>${TITULOS[r.veredicto]}</h2><p>${explicacion(r)}</p></div>
  <div class="cifras">
    <div class="cifra coi"><span>Coste de inacción</span><strong>${coi[0]}</strong><small>${coi[1]}</small></div>
    <div class="cifra"><span>ROI a ${anos}</span><strong>${n(b.roi, pct)}</strong><small>Una cuenta sin costes ocultos daría ${pct(r.tipica.roi ?? 0)}</small></div>
    <div class="cifra"><span>Se recupera en</span><strong>${meses(b.recupera)}</strong><small>Contando la implantación</small></div>
    <div class="cifra"><span>Para no perder, debe evitar</span><strong>${r.equilibrio === null ? 'Más del 100 %' : pct(Math.ceil(r.equilibrio))}</strong><small>del problema. Has previsto el ${pct(r.v.evita)}</small></div>
  </div>
  <div class="bloque simulacion"><h3>${frecuencia(r.sim.mal)}</h3>
    <div class="puntos" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i${i < Math.round(r.sim.mal * 10) ? ' class="mal"' : ''}></i>`).join('')}</div>
    <p class="ayuda">Son ${nf(0).format(VECES)} compras simuladas, variando a la vez datos, costes, plazos y uso. «Mal» es rendir menos del ${pct(r.v.tasa)} anual. ROI central: <b>${pct(r.sim.roi)}</b>; en 8 de cada 10, entre ${pct(r.sim.bajo)} y ${pct(r.sim.alto)}. Los márgenes son orientativos. Cuantos más datos confirmes, menos varía.</p></div>
  <div class="bloque"><h3>Tres escenarios</h3><div class="scroll"><table><thead><tr><th></th><th scope="col">Prudente</th><th scope="col">Según lo previsto</th><th scope="col">Favorable</th></tr></thead><tbody>
    ${linea('Beneficio', 'beneficio', euros)}${linea('Coste total', 'coste', euros)}${linea('ROI', 'roi', pct)}${linea('Se recupera en', 'recupera', meses)}${linea('Valor actual (VAN)', 'van', euros)}
  </tbody></table></div></div>
  <div class="bloque"><h3>Dinero acumulado, mes a mes</h3>
    <div class="leyenda"><span><i style="background:var(--azul)"></i>Según lo previsto</span><span><i style="background:var(--naranja)"></i>Prudente</span></div>
    <div class="grafico"><svg id="linea" role="img" aria-label="Dinero acumulado mes a mes en los escenarios previsto y prudente. El desglose por años tiene las cifras."></svg><div class="globo" hidden></div></div></div>
  <div class="bloque"><h3>Qué puede estropearlo</h3><p class="ayuda">Valor que se pierde si algo sale peor.</p>
    ${r.riesgo.slice(0, 4).map((x) => `<div class="barra"><div><span>${x.texto}</span><b>−${euros(x.cae)}</b></div><i style="width:${x.cae / mayor * 100}%"></i></div>`).join('')}</div>
  <p class="soloImpreso ayuda">${ok} de ${total} datos confirmados. ${r.estimado} de ${r.totalPartidas} costes adicionales son estimaciones.</p>
  <div class="bloque noImprimir"><h3>Revisa antes de enseñarlo</h3><p class="ayuda">Solo para ti: no sale en el PDF.</p><ul class="alertas">
    <li><b>${ok} de ${total}</b> datos confirmados y <b>${r.estimado} de ${r.totalPartidas}</b> costes ocultos todavía estimados.</li>
    ${r.alertas.map((a) => `<li>${a}</li>`).join('')}
    ${b.libre > 0 ? `<li>Además se liberan horas por valor de ${euros(b.libre)}. No están en el ROI porque no reducen gasto por sí solas.</li>` : ''}</ul></div>
  <details id="desglose"${abierto ? ' open' : ''}><summary>De dónde sale cada cifra</summary><div class="scroll"><table><tbody>
    <tr><th scope="row">Pérdida actual, al mes</th><td>${euros(r.perdidas.total)}</td></tr>
    <tr><th scope="row">Precio inicial de tu oferta</th><td>${euros(r.v.precio)}</td></tr>
    <tr><th scope="row">Otros costes al empezar</th><td>${euros(suma(t.iniciales))}</td></tr>
    <tr><th scope="row">Imprevistos (${pct(r.v.imprevistos)}, sin curva de aprendizaje)</th><td>${euros((r.v.precio + suma(t.iniciales) - r.c.bajon) * r.v.imprevistos / 100)}</td></tr>
    <tr><th scope="row">Cuota, al mes</th><td>${euros(r.v.cuota)}</td></tr>
    <tr><th scope="row">Otros costes, al mes</th><td>${euros(suma(t.mensuales))}</td></tr>
    <tr><th scope="row">Coste de salida</th><td>${euros(r.c.salida)}</td></tr>
    ${t.residual ? `<tr><th scope="row">Valor de reventa</th><td>${euros(r.c.residual)}</td></tr>` : ''}
    <tr><th scope="row">Evita × la usan × horas que son dinero</th><td>${pct(r.v.evita)} × ${pct(r.v.adopcion)} × ${pct(r.v.conversion)}</td></tr></tbody></table>
    <table><thead><tr><th scope="col">Acumulado</th><th scope="col">Según lo previsto</th><th scope="col">Prudente</th></tr></thead><tbody>${Array.from({ length: r.v.anos }, (_, i) => `<tr><th scope="row">Año ${i + 1}</th><td>${n(b.acumulado[(i + 1) * 12], euros)}</td><td>${n(p.acumulado[(i + 1) * 12], euros)}</td></tr>`).join('')}</tbody></table></div>
    <p class="ayuda">El coste de inacción reparte el valor actual del proyecto en partes mensuales iguales y cuenta las de los meses de espera. Por eso nunca supera el valor del proyecto. El último factor solo se aplica a las horas ahorradas.</p></details>
  <button type="button" class="boton noImprimir" id="imprimir">Imprimir o guardar en PDF</button>`;
  $('#tituloImpreso').textContent = `${t.nombre}: ROI y coste de inacción${e.cliente ? ` · ${e.cliente}` : ''}${e.ejemplo ? ' · Ejemplo ficticio' : ''}`;
  caja.scrollTop = scroll;
  dibujar();
}

/* ---------- Casos de prueba ---------- */
const VOTOS = { si: 'Sí, compraría', depende: 'Solo con garantías', no: 'No compraría' };
const SALIDA = { si: 'compensa, incluso en el caso prudente', depende: 'compensa, pero con riesgo', dudoso: 'solo compensa si todo sale bien', no: 'no compensa' };
function pintarCaso() {
  $('#casos').innerHTML = Object.entries(CASOS).map(([k, c]) => `<button type="button" data-caso="${k}" aria-pressed="${k === e.caso}">${c.nombre}</button>`).join('');
  const c = CASOS[e.caso], caja = $('#caso'); caja.hidden = !c; if (!c) return;
  // La respuesta sale siempre de los datos originales del caso, aunque luego se cambien.
  const r = calcular(c.tipo, c.v), q = calcular(c.tipo, { ...c.v, ...c.prueba[1] }), b = r.escenarios.base;
  caja.innerHTML = `<h3 style="margin:0">${c.titulo} · ${c.oferta}</h3><p class="ayuda">Empresa ficticia. Esto te cuenta el cliente:</p><blockquote>${c.relato.map((t) => `<p>${t}</p>`).join('')}</blockquote><p><b>${c.propuesta}</b></p>`
    + (e.voto ? `<div class="votoFin" role="status"><p><b>Tú: «${VOTOS[e.voto]}». La calculadora: ${SALIDA[r.veredicto]}${e.voto === (r.veredicto === 'dudoso' ? 'depende' : r.veredicto) ? '. Coincidís.' : '.'}</b></p>
      <p>El ROI sale en ${pct(b.roi)}. Con la cuenta habitual, sin costes ocultos, saldría en ${pct(r.tipica.roi)}. ${c.leccion}</p>
      <p><b>Ahora cambia algo:</b> ${c.prueba[0]} El resultado ${q.veredicto === r.veredicto ? 'sigue siendo' : 'pasa a'} «${TITULOS[q.veredicto].toLowerCase()}», con un ROI de ${pct(q.escenarios.base.roi)}.${q.veredicto === 'no' && q.escenarios.base.roi > 0 ? ` Se recupera el dinero, pero rinde menos que el ${pct(q.v.tasa)} anual que se le exige.` : ''} <button type="button" class="enlace" data-cambio>Probarlo</button> <button type="button" class="enlace" data-original>Volver a los datos originales</button></p></div>`
    : `<p style="margin-top:18px"><b>Si fueras el cliente, ¿lo comprarías?</b> Decide antes de ver el resultado.</p><div class="votos">${Object.entries(VOTOS).map(([k, t]) => `<button type="button" data-voto="${k}">${t}</button>`).join('')}</div>`);
}
const cargarCaso = (k, cambios = {}) => { const c = CASOS[k]; e = { ...nuevo(c.tipo), modo: 'completo', caso: k, voto: e.caso === k ? e.voto : null, cliente: `${c.titulo} (ficticio)`, v: { ...c.v, ...cambios } }; guardar(); pintarFormulario(); pintarResultado(); pintarCaso(); };
document.querySelector('.casos').addEventListener('click', (ev) => {
  const d = ev.target.dataset;
  if (d.caso) { cargarCaso(d.caso); $('#caso').scrollIntoView({ block: 'nearest' }); }
  else if (d.voto) { e.voto = d.voto; guardar(); pintarCaso(); pintarResultado(); }
  else if ('cambio' in d) cargarCaso(e.caso, CASOS[e.caso].prueba[1]);
  else if ('original' in d) cargarCaso(e.caso);
});

/* ---------- Gráfico ---------- */
let escala = null;
function dibujar() {
  const svg = $('#linea'); if (!svg || !ultimo) return;
  const W = svg.clientWidth || 600, H = svg.clientHeight || 230, b = ultimo.escenarios.base.acumulado, p = ultimo.escenarios.prudente.acumulado, n = b.length - 1;
  const min = Math.min(0, ...b, ...p), max = Math.max(0, ...b, ...p), bruto = (max - min || 1) / 4, pot = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 5, 10].map((x) => x * pot).find((x) => x >= bruto);
  const a = Math.floor(min / paso) * paso, z = Math.max(paso, Math.ceil(max / paso) * paso), I = 62, D = 12, T = 10, B = 26;
  const x = (m) => I + m / n * (W - I - D), y = (v) => T + (z - v) / (z - a) * (H - T - B);
  const corto = (v) => Math.abs(v) >= 1e6 ? `${nf(1).format(v / 1e6)} M€` : Math.abs(v) >= 1000 ? `${nf(1).format(v / 1000)} mil` : nf(0).format(v);
  let s = '';
  for (let v = a; v <= z + paso / 2; v += paso) { const c = Math.abs(v) < paso / 1e6; s += `<line x1="${I}" x2="${W - D}" y1="${y(v)}" y2="${y(v)}" stroke="${c ? '#55524e' : '#e8e6e2'}"/><text x="${I - 8}" y="${y(v) + 4}" text-anchor="end">${corto(c ? 0 : v)}</text>`; }
  for (let i = 1; i <= n / 12; i++) s += `<text x="${x(i * 12)}" y="${H - 6}" text-anchor="${i === n / 12 ? 'end' : 'middle'}">Año ${i}</text>`;
  const d = (l) => l.map((v, m) => `${m ? 'L' : 'M'}${x(m).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  s += `<path d="${d(p)}" fill="none" stroke="#c2570c" stroke-width="2"/><path d="${d(b)}" fill="none" stroke="#1d4ed8" stroke-width="2"/>`;
  const rec = ultimo.escenarios.base.recupera;
  if (rec) s += `<circle cx="${x(rec)}" cy="${y(b[rec])}" r="5" fill="#1d4ed8" stroke="#fff" stroke-width="2"/>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = s + `<line id="guia" y1="${T}" y2="${H - B}" stroke="#55524e" visibility="hidden"/>`;
  escala = { I, D, W, n, x, b, p };
}
$('#resultado').addEventListener('pointermove', (ev) => {
  const svg = ev.target.closest('#linea'), globo = document.querySelector('.globo'); if (!globo) return;
  if (!svg || !escala) { globo.hidden = true; $('#guia')?.setAttribute('visibility', 'hidden'); return; }
  const { I, D, W, n, x, b, p } = escala, px = ev.clientX - svg.getBoundingClientRect().left, m = Math.min(n, Math.max(0, Math.round((px - I) / (W - I - D) * n)));
  const g = $('#guia'); g.setAttribute('x1', x(m)); g.setAttribute('x2', x(m)); g.setAttribute('visibility', 'visible');
  globo.hidden = false; globo.innerHTML = `<b>Mes ${m}</b><br>Previsto: ${euros(b[m])}<br>Prudente: ${euros(p[m])}`;
  globo.style.left = `${Math.min(W - globo.offsetWidth, Math.max(0, x(m) + (px > W / 2 ? -globo.offsetWidth - 10 : 10)))}px`;
});
$('#resultado').addEventListener('pointerleave', () => { const g = document.querySelector('.globo'); if (g) g.hidden = true; $('#guia')?.setAttribute('visibility', 'hidden'); });
new ResizeObserver(dibujar).observe($('#resultado'));
addEventListener('beforeprint', () => { const d = $('#desglose'); if (d) d.open = true; dibujar(); });

/* ---------- Eventos ---------- */
const refrescar = () => { guardar(); pintarOcultos(false); pintarResultado(); };
const propio = () => { if (e.ejemplo) { e.ejemplo = false; $('#avisoEjemplo').hidden = true; } };
$('#datos').addEventListener('submit', (ev) => ev.preventDefault());
$('#datos').addEventListener('input', (ev) => {
  const i = ev.target;
  if (i.id === 'cliente') { e.cliente = i.value.trim(); guardar(); pintarResultado(); return; }
  const n = leerNumero(i.value), mal = Number.isNaN(n);
  i.setAttribute('aria-invalid', String(mal)); i.style.borderColor = mal ? 'var(--rojo)' : '';
  if (mal) return;
  propio();
  if (i.dataset.p) { n === null ? delete e.editados[i.dataset.p] : e.editados[i.dataset.p] = n; }
  else if (n === null) delete e.v[i.dataset.k]; else e.v[i.dataset.k] = n;
  refrescar();
});
$('#datos').addEventListener('focusout', (ev) => {
  const i = ev.target; if (!i.dataset || !(i.dataset.k || i.dataset.p)) return;
  i.style.borderColor = ''; i.removeAttribute('aria-invalid');
  i.value = i.dataset.k ? escribir(valor(i.dataset.k)) : escribir(e.editados[i.dataset.p]);
});
$('#datos').addEventListener('click', (ev) => {
  const k = ev.target.dataset.ok; if (!k) return;
  e.ok[k] = !e.ok[k]; ev.target.setAttribute('aria-pressed', String(e.ok[k])); ev.target.textContent = e.ok[k] ? 'Confirmado' : 'Por confirmar';
  guardar(); pintarResultado();
});
const vaciar = () => { e = { ...nuevo(e.tipo), modo: e.modo, ejemplo: false, v: {}, cliente: '' }; guardar(); pintarFormulario(); pintarResultado(); pintarCaso(); document.getElementById('c-horas').focus(); };
$('#vaciar').addEventListener('click', vaciar);
$('#borrar').addEventListener('click', () => { if (confirm('¿Borrar todos los datos de esta calculadora?')) vaciar(); });
document.querySelector('.mandos').addEventListener('change', (ev) => {
  const { name, value } = ev.target;
  if (name === 'modo') { e.modo = value; modo(); pintarOcultos(true); guardar(); return; }
  if (e.ejemplo) e = { ...nuevo(value), modo: e.modo, cliente: e.cliente };
  else {
    e.caso = e.voto = null;
    // Conserva los datos del cliente; los supuestos y costes ocultos dependen del tipo.
    for (const [k] of SUPUESTOS) if (k in TIPOS[value].supuestos) delete e.v[k];
    delete e.v.implantacion; delete e.v.anos; e.tipo = value; e.editados = {};
  }
  guardar(); pintarFormulario(); pintarResultado(); pintarCaso();
});
$('#resultado').addEventListener('click', (ev) => { if (ev.target.id === 'imprimir') print(); });

pintarFormulario(); pintarResultado(); pintarCaso();
})();
