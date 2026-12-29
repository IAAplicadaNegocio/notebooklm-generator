(() => {
const $ = (s) => document.querySelector(s);
const PERFIL = 'ventas', perfil = PERFILES[PERFIL], form = $('#formulario');
let paso = 1, paquete = null;

const opcion = (tipo, nombre, valor, titulo, detalle) => `<label><input type="${tipo}" name="${nombre}" value="${valor}"><span><b>${titulo}</b>${detalle ? `<small>${detalle}</small>` : ''}</span></label>`;
$('#tareas').innerHTML = Object.entries(perfil.TAREAS).map(([k, t]) => opcion('checkbox', 'tareas', k, t.texto)).join('');
$('#skills').innerHTML = Object.entries(perfil.SKILLS).map(([k, s]) => opcion('radio', 'skill', k, s.texto, s.resultado)).join('');
$('#docs').innerHTML = Object.entries(perfil.DOCS).map(([k, d]) => opcion('checkbox', 'docs', k, d.texto)).join('');
$('#fecha').textContent = MENUS_REVISADOS;

const leer = () => {
  const f = new FormData(form), r = Object.fromEntries(f);
  return { ...r, tareas: f.getAll('tareas'), docs: f.getAll('docs') };
};

function validar(n) {
  const r = leer();
  form.querySelectorAll('[aria-invalid]').forEach((c) => c.removeAttribute('aria-invalid'));
  const falta = (id, msg) => { const c = document.getElementById(id); c.setAttribute('aria-invalid', 'true'); c.focus(); return msg; };
  if (n === 1 && !r.licencia) return 'Elige tu licencia para continuar.';
  if (n === 2) for (const [id, msg] of [['rol', 'Escribe tu puesto.'], ['vende', 'Escribe qué vendéis.'], ['clientes', 'Escribe a quién vendéis.']]) if (!r[id].trim()) return falta(id, msg);
  if (n === 3 && !r.tareas.length) return 'Marca al menos una tarea.';
  if (n === 3 && !r.skill) return 'Elige qué tarea convertimos en skill.';
  if (n === 4 && !r.herramienta) return 'Indica dónde guardas tus archivos.';
  if (n === 5 && r.descuento.trim()) {
    const d = Number(r.descuento.replace('%', '').replace(',', '.'));
    if (!(d >= 0 && d <= 50)) return falta('descuento', 'Escribe un descuento entre 0 y 50, solo con números.');
    form.elements.descuento.value = String(d);
  }
  return '';
}

function pintarPaso(n, enfocar = true) {
  paso = n;
  form.hidden = false; $('#resultado').hidden = true;
  form.querySelectorAll('.paso').forEach((s) => { s.hidden = Number(s.dataset.paso) !== n; });
  [...$('#pasos').children].forEach((li, i) => {
    li.className = i + 1 < n ? 'hecho' : i + 1 === n ? 'actual' : '';
    i + 1 === n ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current');
  });
  $('#atras').hidden = n === 1;
  $('#siguiente').textContent = n === 5 ? 'Crear mi paquete' : 'Siguiente';
  $('#error').textContent = '';
  if (enfocar) { form.querySelector(`[data-paso="${n}"] h2`).focus({ preventScroll: true }); $('#pasos').scrollIntoView({ block: 'start' }); }
}

function mostrar(vista) {
  const caja = $('#vista'); caja.replaceChildren();
  if (vista === 'guia') {
    const f = document.createElement('iframe');
    f.title = 'Guía de montaje'; f.setAttribute('sandbox', 'allow-scripts allow-popups'); f.allow = 'clipboard-write'; f.srcdoc = paquete.guia;
    caja.append(f);
  } else {
    const pre = document.createElement('pre');
    pre.textContent = vista === 'instrucciones' ? paquete.instrucciones : vista === 'skill' ? paquete.skill.md : Object.values(paquete.documentos).join('\n\n');
    caja.append(pre);
  }
  [...$('#pestanas').children].forEach((b) => b.setAttribute('aria-selected', String(b.dataset.vista === vista)));
}

function pintarResultado(respuestas, esEjemplo) {
  paquete = generarPaquete(PERFIL, respuestas);
  $('#tituloResultado').textContent = esEjemplo ? 'Ejemplo: una empresa ficticia' : 'Tu paquete está listo';
  $('#resumen').textContent = `Incluye la guía de montaje para tu licencia, las instrucciones, tres documentos base y la skill «${paquete.skill.texto.toLowerCase()}».`;
  $('#modificar').textContent = esEjemplo ? 'Crear el mío' : 'Modificar respuestas';
  $('#modificar').dataset.ejemplo = esEjemplo ? '1' : '';
  $('#reiniciar').hidden = esEjemplo;
  form.hidden = true; $('#resultado').hidden = false;
  [...$('#pasos').children].forEach((li) => { li.className = esEjemplo ? '' : 'hecho'; li.removeAttribute('aria-current'); });
  mostrar('guia');
  $('#tituloResultado').focus({ preventScroll: true }); $('#resultado').scrollIntoView({ block: 'start' });
}

$('#pestanas').innerHTML = [['guia', 'Guía'], ['instrucciones', 'Instrucciones'], ['skill', 'Skill'], ['documentos', 'Documentos']].map(([v, t]) => `<button type="button" role="tab" data-vista="${v}">${t}</button>`).join('');
$('#pestanas').addEventListener('click', (e) => { if (e.target.dataset.vista) mostrar(e.target.dataset.vista); });

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const error = validar(paso);
  $('#error').textContent = error;
  if (error) return;
  paso < 5 ? pintarPaso(paso + 1) : pintarResultado(leer(), false);
});
$('#atras').addEventListener('click', () => pintarPaso(paso - 1));
$('#verEjemplo').addEventListener('click', () => pintarResultado(perfil.ejemplo, true));
$('#modificar').addEventListener('click', (e) => pintarPaso(e.target.dataset.ejemplo ? paso : 5));
$('#reiniciar').addEventListener('click', () => { form.reset(); pintarPaso(1); });
$('#descargar').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([paquete.zip], { type: 'application/zip' }));
  a.download = paquete.nombre;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
});

pintarPaso(1, false);
})();
