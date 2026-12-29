// Motor de cálculo: funciones puras, sin pantalla. Cálculo mes a mes.
(() => {
/* Los porcentajes de las estimaciones son puntos de partida razonados, no medias de mercado.
   Cada estimación es { id, texto, porque, f(v) }: «porque» se enseña al usuario. */
const base = (v) => v.precio + 12 * v.cuota;
const valor = (v) => v.precio || v.valorEquipo; // con renting no hay precio de compra
const horasMes = 160;

const TIPOS = {
  software: {
    nombre: 'Software', precio: 'Implantación y licencias iniciales', cuota: 'Cuota mensual', cuotaDesde: 1,
    supuestos: { implantacion: 4, arranque: 4, adopcion: 80, conversion: 25, subida: 4, imprevistos: 15, erosion: 0, anos: 3 },
    iniciales: [
      { id: 'integracion', texto: 'Integración con otros sistemas', porque: '20 % del coste del primer año', f: (v) => base(v) * .20 },
      { id: 'migracion', texto: 'Migración y limpieza de datos', porque: '10 % del coste del primer año', f: (v) => base(v) * .10 },
      { id: 'interno', texto: 'Horas del equipo interno', porque: '40 h al mes durante la implantación', f: (v) => 40 * v.implantacion * v.costeHora },
      { id: 'formacion', texto: 'Formación de usuarios', porque: '8 h por usuario', f: (v) => v.usuarios * 8 * v.costeHora },
      { id: 'bajon', texto: 'Curva de aprendizaje', porque: '10 % menos de productividad durante un mes', f: (v) => v.usuarios * horasMes * .10 * v.costeHora },
    ],
    mensuales: [
      { id: 'soporte', texto: 'Soporte y actualizaciones', porque: '18 % anual del pago inicial, solo si no hay cuota', f: (v) => v.cuota > 0 ? 0 : v.precio * .18 / 12 },
      { id: 'mantenimiento', texto: 'Mantenimiento de integraciones', porque: '15 % anual del coste de integración', f: (v) => base(v) * .20 * .15 / 12 },
      { id: 'administracion', texto: 'Administración interna', porque: '8 h al mes', f: (v) => 8 * v.costeHora },
      { id: 'reciclaje', texto: 'Formación de nuevos empleados', porque: '15 % de rotación anual', f: (v) => v.usuarios * 8 * v.costeHora * .15 / 12 },
    ],
    salida: { id: 'salida', texto: 'Cambio de proveedor y recuperación de datos', porque: '5 % del coste del primer año, al final', f: (v) => base(v) * .05 },
    ejemplo: { costeHora: 24, usuarios: 30, horas: 250, errores: 75, costeError: 60, gasto: 4500, precio: 18000, cuota: 1500, evita: 60, implantacion: 4 },
  },
  equipo: {
    nombre: 'Maquinaria', precio: 'Precio del equipo', cuota: 'Contrato de mantenimiento o renting, al mes', cuotaDesde: 2,
    supuestos: { implantacion: 6, arranque: 3, adopcion: 90, conversion: 25, subida: 3, imprevistos: 10, erosion: 0, anos: 5 },
    iniciales: [
      { id: 'instalacion', texto: 'Obra, instalación y acometidas', porque: '10 % del precio', f: (v) => valor(v) * .10 },
      { id: 'transporte', texto: 'Transporte y puesta en marcha', porque: '5 % del precio', f: (v) => valor(v) * .05 },
      { id: 'normativa', texto: 'Seguridad, normativa y permisos', porque: '3 % del precio', f: (v) => valor(v) * .03 },
      { id: 'paradaInstalacion', texto: 'Parada de producción al instalar', porque: '16 h al coste de parada que indiques', f: (v) => 16 * v.costeParada },
      { id: 'interno', texto: 'Horas del equipo interno', porque: '40 h al mes durante la instalación', f: (v) => 40 * v.implantacion * v.costeHora },
      { id: 'formacion', texto: 'Formación de operarios', porque: '16 h por persona', f: (v) => v.usuarios * 16 * v.costeHora },
      { id: 'bajon', texto: 'Curva de aprendizaje', porque: '15 % menos de productividad durante un mes', f: (v) => v.usuarios * horasMes * .15 * v.costeHora },
    ],
    mensuales: [
      { id: 'mantenimiento', texto: 'Repuestos y mantenimiento', porque: '5 % anual del precio; 2 % si hay contrato', f: (v) => valor(v) * (v.cuota > 0 ? .02 : .05) / 12 },
      { id: 'energia', texto: 'Energía y consumibles adicionales', porque: '2 % anual del precio', f: (v) => valor(v) * .02 / 12 },
      { id: 'seguro', texto: 'Seguro', porque: '0,5 % anual del precio', f: (v) => valor(v) * .005 / 12 },
    ],
    salida: { id: 'salida', texto: 'Desmontaje y retirada', porque: '2 % del precio, al final', f: (v) => valor(v) * .02 },
    residual: { id: 'residual', texto: 'Valor de reventa', porque: '15 % del precio, al final', f: (v) => v.precio * .15 },
    ejemplo: { costeHora: 24, usuarios: 8, horas: 120, errores: 180, costeError: 25, paradas: 18, costeParada: 320, precio: 160000, cuota: 0, evita: 65, implantacion: 6 },
  },
  servicio: {
    nombre: 'Servicio', precio: 'Precio del proyecto', cuota: 'Cuota mensual', cuotaDesde: 1,
    supuestos: { implantacion: 3, arranque: 3, adopcion: 70, conversion: 25, subida: 3, imprevistos: 10, erosion: 15, anos: 3 },
    iniciales: [
      { id: 'cambios', texto: 'Aplicar las recomendaciones', porque: '15 % del coste del primer año', f: (v) => base(v) * .15 },
      { id: 'interno', texto: 'Horas del equipo interno', porque: '50 h al mes durante el proyecto', f: (v) => 50 * v.implantacion * v.costeHora },
      { id: 'formacion', texto: 'Tiempo de los asistentes', porque: '12 h por persona', f: (v) => v.usuarios * 12 * v.costeHora },
      { id: 'gastos', texto: 'Viajes, salas y materiales', porque: '5 % del coste del primer año', f: (v) => base(v) * .05 },
      { id: 'bajon', texto: 'Curva de aprendizaje', porque: '5 % menos de productividad durante un mes', f: (v) => v.usuarios * horasMes * .05 * v.costeHora },
    ],
    mensuales: [
      { id: 'seguimiento', texto: 'Seguimiento interno', porque: '8 h al mes', f: (v) => 8 * v.costeHora },
      { id: 'refuerzo', texto: 'Sesiones de refuerzo', porque: '10 % anual del coste del primer año', f: (v) => base(v) * .10 / 12 },
    ],
    salida: { id: 'salida', texto: 'Traspaso o cierre', porque: '3 % del coste del primer año, al final', f: (v) => base(v) * .03 },
    ejemplo: { costeHora: 24, usuarios: 12, horas: 60, ventas: 14, margenVenta: 1100, precio: 24000, cuota: 600, evita: 35, implantacion: 3 },
  },
};

const GENERALES = { tasa: 10, espera: 6, crecimiento: 0 };
const CAMPOS = ['costeHora', 'usuarios', 'horas', 'errores', 'costeError', 'ventas', 'margenVenta', 'paradas', 'costeParada', 'gasto', 'ingresos', 'sustituye', 'precio', 'valorEquipo', 'cuota', 'evita'];

// Une lo escrito por el usuario con los valores de partida de cada tipo.
function completar(tipo, entrada = {}) {
  const v = Object.fromEntries(CAMPOS.map((c) => [c, 0]));
  Object.assign(v, GENERALES, TIPOS[tipo].supuestos);
  for (const [k, x] of Object.entries(entrada)) if (typeof x === 'number' && Number.isFinite(x)) v[k] = Math.max(0, x);
  for (const k of ['evita', 'adopcion', 'conversion', 'erosion']) v[k] = Math.min(100, v[k]);
  v.anos = Math.min(10, Math.max(1, Math.round(v.anos)));
  v.implantacion = Math.min(36, Math.round(v.implantacion)); v.arranque = Math.min(24, Math.round(v.arranque)); v.espera = Math.min(v.anos * 12, Math.round(v.espera));
  return v;
}

const partidas = (tipo) => { const t = TIPOS[tipo]; return [...t.iniciales, ...t.mensuales, t.salida, ...(t.residual ? [t.residual] : [])]; };
// Importe de cada partida: el que ha escrito el usuario o, si no hay, la estimación.
function costes(tipo, v, editados = {}) {
  return Object.fromEntries(partidas(tipo).map((p) => [p.id, typeof editados[p.id] === 'number' ? Math.max(0, editados[p.id]) : p.f(v)]));
}

function perdidas(v) {
  const tiempo = v.horas * v.costeHora;
  const dinero = v.errores * v.costeError + v.ventas * v.margenVenta + v.paradas * v.costeParada + v.gasto;
  return { tiempo, dinero, total: tiempo + dinero };
}

// c se calcula una vez con los datos base; los escenarios mueven v y kInicial, no el presupuesto.
function flujos(tipo, v, c, { kInicial = 1, kMensual = 1, kReventa = 1 } = {}) {
  const t = TIPOS[tipo], n = v.anos * 12, sal = [], p = perdidas(v);
  const extra = t.iniciales.filter((x) => x.id !== 'bajon').reduce((s, x) => s + c[x.id], 0);
  const inicial = (v.precio + extra) * (1 + v.imprevistos / 100) * kInicial;
  const mensual = t.mensuales.reduce((s, x) => s + c[x.id], 0) * kMensual;
  const meses = Math.max(1, v.implantacion);
  for (let m = 1; m <= n; m++) {
    const k = m; let coste = 0, beneficio = 0, libre = 0;
    {
      const sube = (1 + v.subida / 100) ** Math.floor((k - 1) / 12);
      if (k <= meses) coste += inicial / meses;
      if (k === v.implantacion + 1) coste += c.bajon * kInicial;
      if (t.cuotaDesde === 1 || k > v.implantacion) coste += v.cuota * sube;
      if (k > v.implantacion) {
        coste += mensual * sube;
        const uso = k - v.implantacion;
        const rampa = v.arranque ? Math.min(1, uso / v.arranque) : 1;
        const eficaz = v.evita / 100 * v.adopcion / 100 * rampa * (1 - v.erosion / 100) ** Math.floor((uso - 1) / 12);
        const crece = (1 + v.crecimiento / 100) ** Math.floor((m - 1) / 12);
        beneficio += (p.tiempo * v.conversion / 100 + p.dinero) * eficaz * crece;
        libre += p.tiempo * (1 - v.conversion / 100) * eficaz * crece;
        beneficio += v.ingresos * v.adopcion / 100 * rampa + v.sustituye;
      }
      if (m === n) { coste += c.salida; beneficio += (c.residual || 0) * kReventa; }
    }
    sal.push({ mes: m, coste, beneficio, libre });
  }
  return sal;
}

const van = (fl, tasa) => { const r = (1 + tasa / 100) ** (1 / 12) - 1; return fl.reduce((s, f, i) => s + (f.beneficio - f.coste) / (1 + r) ** (i + 1), 0); };
function medir(fl, tasa) {
  const suma = (k) => fl.reduce((s, f) => s + f[k], 0), coste = suma('coste'), beneficio = suma('beneficio');
  let ac = 0, recupera = null; const acumulado = [0];
  for (const f of fl) { ac += f.beneficio - f.coste; acumulado.push(ac); if (ac < 0) recupera = null; else if (recupera === null) recupera = f.mes; }
  return { coste, beneficio, neto: beneficio - coste, libre: suma('libre'), roi: coste > 0 ? (beneficio - coste) / coste * 100 : null, recupera, van: van(fl, tasa), acumulado };
}

const ESCENARIOS = {
  prudente: { ajusta: (v) => ({ ...v, implantacion: Math.ceil(v.implantacion * 1.5), evita: v.evita * .75, adopcion: v.adopcion * .85, conversion: v.conversion / 2, ingresos: v.ingresos * .75 }), kInicial: 1.25, kMensual: 1.15, kReventa: .5 },
  base: { ajusta: (v) => v, kInicial: 1 },
  favorable: { ajusta: (v) => ({ ...v, evita: Math.min(100, v.evita * 1.1), adopcion: Math.min(100, v.adopcion * 1.1), ingresos: v.ingresos * 1.1 }), kInicial: 1 },
};

/* Simulación: repite la compra variando a la vez los datos y los supuestos.
   Los márgenes son criterio propio y tiran a pesimistas: los proyectos se tuercen más que mejoran.
   Lo confirmado varía menos. La semilla es fija para que el mismo caso dé siempre el mismo resultado. */
const VECES = 1000;
function simular(tipo, v, editados = {}, ok = {}) {
  let s = 7;
  const azar = () => (s = s * 16807 % 2147483647) / 2147483647;
  const varia = (min, max) => { const u = azar(), f = (1 - min) / (max - min); return u < f ? min + Math.sqrt(u * (max - min) * (1 - min)) : max - Math.sqrt((1 - u) * (max - min) * (max - 1)); };
  let mal = 0; const rois = [];
  for (let i = 0; i < VECES; i++) {
    const x = { ...v };
    for (const k of ['horas', 'errores', 'ventas', 'paradas', 'gasto']) { const f = varia(.6, 1.2); if (!ok[k]) x[k] *= f; }
    x.evita = Math.min(100, v.evita * (ok.evita ? varia(.85, 1.1) : varia(.5, 1.15)));
    x.adopcion = Math.min(100, v.adopcion * varia(.6, 1.15));
    x.conversion = Math.min(100, v.conversion * varia(.01, 2));
    x.implantacion = Math.round(v.implantacion * (ok.implantacion ? varia(.9, 1.3) : varia(.8, 2)));
    x.ingresos *= ok.ingresos ? varia(.85, 1.1) : varia(.5, 1.15);
    const fp = varia(.95, 1.4); if (!ok.precio) x.precio *= fp;
    const c = costes(tipo, v, editados);
    for (const p of partidas(tipo)) { const f = varia(.7, 1.6), g = varia(.95, 1.1); c[p.id] *= p.id === 'residual' ? 2 - (typeof editados[p.id] === 'number' ? g : f) : typeof editados[p.id] === 'number' ? g : f; }
    const r = medir(flujos(tipo, x, c), v.tasa);
    if (r.van < 0) mal++;
    rois.push(r.roi ?? 0);
  }
  rois.sort((a, b) => a - b);
  return { veces: VECES, mal: mal / VECES, roi: rois[VECES / 2], bajo: rois[VECES * .1], alto: rois[VECES * .9] };
}

function calcular(tipo, entrada, editados, ok) {
  const v = completar(tipo, entrada), c = costes(tipo, v, editados), t = TIPOS[tipo], p = perdidas(v);
  const correr = (vv, op) => medir(flujos(tipo, vv, c, op), v.tasa);
  const esc = Object.fromEntries(Object.entries(ESCENARIOS).map(([k, e]) => [k, correr(e.ajusta(v), e)]));
  const b = esc.base;

  // COI: el VAN repartido en cuotas mensuales iguales (renta equivalente), por los meses de espera.
  // Quien espera no pierde vida útil del proyecto: pierde lo que este le habría dado en esos meses.
  // Así el COI nunca supera el valor del proyecto.
  const des = (meses) => v.tasa > 0 ? 1 - (1 + v.tasa / 100) ** (-meses / 12) : meses;
  const coi = b.van > 0 ? b.van * des(v.espera) / des(v.anos * 12) : null;

  // Punto de equilibrio: qué parte del problema hay que evitar para que el VAN sea cero.
  let equilibrio = null;
  const conEvita = (x) => correr({ ...v, evita: x }).van;
  if (p.total > 0 && conEvita(100) >= 0) {
    let a = 0, z = 100;
    if (conEvita(0) >= 0) z = 0; else for (let i = 0; i < 40; i++) { const m = (a + z) / 2; conEvita(m) >= 0 ? z = m : a = m; }
    equilibrio = z;
  }

  const riesgo = [
    ['Evita un 20 % menos de lo previsto', correr({ ...v, evita: v.evita * .8 })],
    ['La usa un 20 % menos de gente', correr({ ...v, adopcion: v.adopcion * .8 })],
    ['La puesta en marcha cuesta un 20 % más', correr(v, { kInicial: 1.2 })],
    ['La cuota y los gastos mensuales suben un 20 %', medir(flujos(tipo, { ...v, cuota: v.cuota * 1.2 }, { ...c, ...Object.fromEntries(t.mensuales.map((x) => [x.id, c[x.id] * 1.2])) }), v.tasa)],
    ['La implantación dura el doble', correr({ ...v, implantacion: v.implantacion * 2 })],
  ].map(([texto, r]) => ({ texto, cae: Math.max(0, b.van - r.van) })).sort((x, y) => y.cae - x.cae);

  // La cuenta que haría un folleto: sin costes ocultos, sin arranque y con adopción total.
  const n = v.anos * 12, bT = (p.total * v.evita / 100 + v.ingresos + v.sustituye) * n, cT = v.precio + v.cuota * n;
  const tipica = { coste: cT, beneficio: bT, roi: cT > 0 ? (bT - cT) / cT * 100 : null };

  const alertas = [];
  const hay = p.total > 0 || v.ingresos > 0 || v.sustituye > 0;
  if (b.roi !== null && b.roi > 300) alertas.push('El ROI supera el 300 %. Un director financiero no se lo creerá sin pruebas: revisa las pérdidas y lo que evita la solución.');
  if (v.evita > 70 && p.total > 0) alertas.push(`Has puesto que evita el ${Math.round(v.evita)} % del problema. Necesitas un caso real que lo respalde.`);
  if (v.horas > 0 && v.gasto > 0) alertas.push('Hay horas y gasto evitable. Si el gasto incluye horas extra, comprueba que no cuentas las mismas horas dos veces.');
  if (v.errores > 0 && v.ventas > 0) alertas.push('Hay errores y ventas perdidas. Comprueba que el coste de cada error no incluya ya la venta perdida.');
  if (v.usuarios === 0 && hay) alertas.push('Falta indicar cuántas personas la usarán: sin ese dato, la formación y la curva de aprendizaje salen a cero.');
  if (b.van > 0 && esc.prudente.van < 0) alertas.push('En el escenario prudente se pierde dinero. Plantea un piloto, un pago por fases o una garantía.');
  if (p.tiempo > p.dinero && v.conversion > 0) alertas.push('La mayor parte del problema es tiempo. Pregunta qué hará la empresa con esas horas: si no reduce gasto ni vende más, no es dinero.');

  if (v.paradas > 0 && (v.horas > 0 || v.ventas > 0)) alertas.push('Hay paradas. Comprueba que su coste por hora no incluya sueldos o ventas que ya has contado aparte.');
  if (v.ventas > 0) alertas.push('¿Las ventas perdidas lo son de verdad? Descuenta las que se recuperan más tarde y las que no podríais atender.');

  const lista = [...t.iniciales, ...t.mensuales, t.salida];
  const estimado = lista.reduce((s, x) => typeof (editados || {})[x.id] === 'number' ? s : s + 1, 0);
  const sim = simular(tipo, v, editados, ok);
  const veredicto = !hay || (v.precio + v.cuota === 0) || (tipo === 'equipo' && valor(v) === 0) ? 'faltan' : b.van <= 0 ? 'no' : sim.mal > .5 ? 'dudoso' : esc.prudente.van > 0 && sim.mal <= .25 ? 'si' : 'depende';
  return { v, c, perdidas: p, escenarios: esc, coi, equilibrio, riesgo, tipica, alertas, veredicto, sim, estimado, totalPartidas: lista.length };
}

const M = { TIPOS, VECES, CAMPOS, GENERALES, partidas, completar, calcular };
globalThis.MOTOR = M;
if (typeof module !== 'undefined') module.exports = M;
})();
