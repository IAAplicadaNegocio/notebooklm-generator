// Convierte las respuestas en el paquete descargable. Sin dependencias ni llamadas externas.
(() => {
const linea = (t) => String(t ?? '').replace(/\s+/g, ' ').replace(/`{3,}/g, "'''").trim().replace(/[.\s]+$/, '');

function limpiar(r) {
  const d = Math.min(50, Math.max(0, Number(String(r.descuento ?? '').replace(',', '.')) || 0));
  return {
    ...r,
    rol: linea(r.rol), empresa: linea(r.empresa), vende: linea(r.vende), clientes: linea(r.clientes),
    evitar: linea(r.evitar), aprueba: linea(r.aprueba) || 'dirección', descuento: d,
    limites: String(r.limites ?? '').split('\n').map((l) => linea(l.replace(/^\s*[-*•]\s*/, ''))).filter(Boolean).map((l) => l + '.'),
  };
}

/* ---------- Markdown mínimo a HTML (solo lo que usan las plantillas) ---------- */
const escapar = (t) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const enLinea = (t) => escapar(t)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+|#[\w-]+)\)/g, (_, a, u) => u[0] === '#' ? `<a href="${u}">${a}</a>` : `<a href="${u}" target="_blank" rel="noopener">${a}</a>`)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\*([^*]+)\*/g, '<em>$1</em>');

function aHtml(md) {
  return md.trim().split(/\n{2,}/).map((b) => {
    const ls = b.split('\n');
    const h = b.match(/^(#{1,4}) (.*)$/);
    if (h) return `<h${h[1].length}>${enLinea(h[2])}</h${h[1].length}>`;
    if (ls.every((l) => /^- \[ \] /.test(l))) return `<ul class="lista-check">${ls.map((l) => `<li><label><input type="checkbox"> <span>${enLinea(l.slice(6))}</span></label></li>`).join('')}</ul>`;
    if (ls.every((l) => l.startsWith('- '))) return `<ul>${ls.map((l) => `<li>${enLinea(l.slice(2))}</li>`).join('')}</ul>`;
    if (ls.every((l) => /^\d+\. /.test(l))) return `<ol>${ls.map((l) => `<li>${enLinea(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    if (ls[0].startsWith('|')) {
      const f = ls.filter((l) => !/^\|[\s|-]+$/.test(l)).map((l) => l.slice(1, -1).split('|').map((c) => enLinea(c.trim())));
      return `<div class="tabla"><table><thead><tr>${f[0].map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${f.slice(1).map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    return `<p>${enLinea(ls.join(' '))}</p>`;
  }).join('\n');
}
const copiable = (t) => `<div class="copiable"><button type="button">Copiar</button><pre>${escapar(t)}</pre></div>`;

/* ---------- Guía única, para abrir con doble clic ---------- */
function guia(r, perfil, lic, skill, instrucciones) {
  const zip = `${skill.id}.zip`;
  const herramienta = { google: 'Google Drive', microsoft: 'Microsoft 365' }[r.herramienta];
  const s = (id, titulo, html) => `<section id="${id}"><h2>${titulo}</h2>\n${html}</section>`;
  const docs = r.docs.map((d) => `- ${perfil.DOCS[d].subir(r)}`).join('\n');
  const prompts = perfil.prompts(r);

  const semanal = herramienta
    ? aHtml(`Claude revisa tus oportunidades cada semana y te deja preparadas las prioridades.

1. Guarda el Excel de oportunidades en ${herramienta}, con estas columnas: empresa, importe, probabilidad, fase, último contacto, siguiente paso y fecha del siguiente paso.
2. ${lic.conector(herramienta)}
3. Prueba este encargo en una conversación normal. Prográmalo solo cuando el resultado te sirva.`)
      + copiable(perfil.encargoSemanal(r, `Abre el archivo [nombre exacto] de ${herramienta}.`))
      + aHtml(`**Para programarlo:**

1. Abre **Programado** (*Scheduled*) en la barra lateral y elige **Nueva tarea > Configurar manualmente** (*New task > Set up manually*).
2. Pega el encargo y elige frecuencia semanal, los lunes a primera hora.
3. No selecciones una carpeta de tu ordenador: si lo haces, la tarea solo funcionará con el equipo encendido y Claude abierto.
4. Revisa el primer resultado contra tu Excel.

Si una herramienta está configurada para pedir permiso siempre, la tarea puede quedarse esperando tu respuesta o terminar sin usarla.`)
    : aHtml(`Has indicado que no usas Google Drive ni Microsoft 365, así que la revisión es manual. Pon un aviso en tu calendario cada lunes, abre una conversación en el proyecto, adjunta el Excel y pega este encargo.`)
      + copiable(perfil.encargoSemanal(r, 'Revisa el Excel adjunto.'));

  const cuerpo = [
    s('antes', 'Antes de empezar', aHtml(lic.antes)),
    s('paso-1', 'Paso 1 · Crea el proyecto', aHtml(`1. Abre [Proyectos](https://claude.ai/projects) y pulsa **Nuevo proyecto** (*New project*).
2. Ponle un nombre, por ejemplo «Ventas».
3. Si aparece **Project coordinator**, desactívalo. Así creas un proyecto clásico, el tipo para el que está escrita esta guía.${lic.privado}`)),
    s('paso-2', 'Paso 2 · Pega las instrucciones', aHtml('Copia este texto, pulsa **Establecer instrucciones** (*Set project instructions*) en tu proyecto, pégalo y guarda.') + copiable(instrucciones)),
    s('paso-3', 'Paso 3 · Sube los documentos', aHtml(`Lee antes el [semáforo de datos](#semaforo). Después, pulsa **+** en la zona de archivos del proyecto y sube los tres archivos de la carpeta \`documentos\`.${docs ? `\n\n**Según lo que nos has contado, además:**\n\n${docs}` : ''}`)),
    s('paso-4', 'Paso 4 · Instala tu skill', aHtml(`Una skill es un encargo que Claude ya sabe hacer. La tuya: **${skill.texto.toLowerCase()}**. ${skill.resultado}.\n\n${lic.skill(zip)}`)),
    s('paso-5', 'Paso 5 · Haz la entrevista inicial', aHtml('Es el paso que más mejora el resultado: unos 15 minutos. Abre una conversación **dentro del proyecto** y pega este texto. Al terminar, sustituye los tres documentos por las versiones completas.') + copiable(prompts[0][1])),
    s('paso-6', 'Paso 6 · Comprueba que funciona', aHtml('Haz cada prueba en una conversación nueva dentro del proyecto. No lo uses con clientes hasta que las supere. Los datos son ficticios.')
      + perfil.pruebas(r).map((p, i) => `<h3>Prueba ${i + 1} · ${p.titulo}</h3>` + copiable(p.encargo) + aHtml(p.esperado.map((e) => `- [ ] ${e}`).join('\n'))).join('\n')
      + aHtml(`**Si algo falla:**

- **Cálculos:** pide «Muestra el cálculo línea por línea». Si persiste, prueba con un modelo más potente.
- **Límites:** comprueba que has guardado las instrucciones y que estás dentro del proyecto.
- **Skill:** comprueba que está subida y activada, y nómbrala en el encargo.`)),
    s('paso-7', 'Paso 7 · Tu revisión de los lunes (opcional)', semanal),
    s('prompts', 'Prompts para el día a día', aHtml('Sustituye lo que está entre [corchetes].') + prompts.slice(1).map(([t, p]) => `<h3>${t}</h3>` + copiable(p)).join('\n')),
    s('semaforo', 'Semáforo de datos', aHtml(`${lic.semaforo.intro}

### 🟢 Puedes subirlo

- Catálogo, web y material comercial público.
- Plantillas de correo y de propuesta sin datos de clientes.
- Descripción de tu cliente ideal, objeciones y argumentos sin nombres.

### 🟡 Prepáralo antes

| Información | Qué hacer |
|---|---|
${lic.semaforo.preparar}

### 🔴 No lo subas

- Contraseñas, claves de acceso y datos bancarios o de tarjetas.
- DNI, datos de salud y otra información personal sensible.
- Documentos de terceros que un acuerdo de confidencialidad te impida compartir.
- Bases de datos completas de contactos, si solo necesitas unos pocos.

### Dos cuidados más

- ${lic.semaforo.cuidado}
- Si dudas, no lo subas y pregunta a quien lleve la protección de datos.

*Guía práctica, no asesoramiento legal.*`)),
    s('equipo', 'Compartirlo con tu equipo', aHtml(lic.compartir)),
    s('modelo', 'Qué modelo elegir', aHtml(lic.modelo)),
  ].join('\n');

  const indice = [['antes', 'Antes de empezar'], ['paso-1', '1 · Proyecto'], ['paso-2', '2 · Instrucciones'], ['paso-3', '3 · Documentos'], ['paso-4', '4 · Skill'], ['paso-5', '5 · Entrevista'], ['paso-6', '6 · Pruebas'], ['paso-7', '7 · Lunes'], ['prompts', 'Prompts'], ['semaforo', 'Semáforo de datos'], ['equipo', 'Equipo'], ['modelo', 'Modelo']];

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Empieza aquí · ${perfil.nombre}</title>
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1c1c24;background:#fff;overflow-wrap:break-word}
main,header>div{max-width:760px;margin:0 auto;padding:0 20px}
header{background:#eef0ff;padding:36px 0 24px}h1{font-size:2rem;line-height:1.15;margin:0 0 8px}header p{margin:0}
nav{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:18px;font-size:.92rem}
a{color:#4338ca}section{padding:28px 0;border-bottom:1px solid #e4e4e7}h2{font-size:1.4rem;margin:0 0 12px;line-height:1.25}h3{font-size:1.05rem;margin:26px 0 8px}
li{margin:5px 0}code{background:#f0f0f4;padding:1px 6px;border-radius:4px;font-size:.92em}
.copiable{position:relative;margin:14px 0;border:1px solid #c7caf5;border-radius:10px;background:#f8f8ff}
.copiable pre{margin:0;padding:16px;padding-top:54px;white-space:pre-wrap;overflow-wrap:anywhere;font:.9rem/1.55 ui-monospace,Consolas,monospace}
.copiable button{position:absolute;top:8px;right:8px;min-height:38px;padding:0 16px;border:0;border-radius:8px;background:#4f46e5;color:#fff;font:600 .92rem system-ui,sans-serif;cursor:pointer}
.lista-check{list-style:none;padding:0}.lista-check label{display:flex;gap:10px;align-items:flex-start;cursor:pointer}.lista-check input{width:18px;height:18px;margin-top:4px;flex:none}
.tabla{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.95rem}th,td{text-align:left;vertical-align:top;padding:9px 12px 9px 0;border-bottom:1px solid #e4e4e7}
:focus-visible{outline:3px solid #818cf8;outline-offset:2px}footer{padding:24px 0 48px;font-size:.88rem;color:#52525b}
@media print{nav,.copiable button{display:none}.copiable pre{padding-top:16px}}
</style>
</head>
<body>
<header><div>
<h1>Tu Claude para ventas, paso a paso</h1>
<p>Licencia: ${lic.nombre}. Unos 30 minutos, mejor desde un ordenador.</p>
<nav aria-label="Índice">${indice.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
</div></header>
<main>
${cuerpo}
<footer>Menús de Claude revisados el ${globalThis.MENUS_REVISADOS}. Pueden variar: Claude despliega cambios por fases. Entre paréntesis tienes el nombre en inglés.</footer>
</main>
<script>
document.addEventListener('click', async (e) => {
  const b = e.target.closest('.copiable button'); if (!b) return;
  const pre = b.nextElementSibling; let ok = false;
  try { await navigator.clipboard.writeText(pre.textContent); ok = true; } catch {
    const s = getSelection(); s.selectAllChildren(pre);
    try { ok = document.execCommand('copy'); } catch {}
    if (ok) s.removeAllRanges();
  }
  b.textContent = ok ? 'Copiado' : 'Pulsa Ctrl+C o Cmd+C';
  setTimeout(() => { b.textContent = 'Copiar'; }, 2500);
});
<\/script>
</body>
</html>
`;
}

/* ---------- ZIP sin compresión ---------- */
const TABLA = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = (b) => { let c = ~0; for (const x of b) c = TABLA[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };

function crearZip(archivos, fecha = new Date()) {
  const cod = new TextEncoder(), partes = [], central = [];
  const hora = fecha.getHours() << 11 | fecha.getMinutes() << 5 | fecha.getSeconds() >> 1;
  const dia = (fecha.getFullYear() - 1980) << 9 | (fecha.getMonth() + 1) << 5 | fecha.getDate();
  let pos = 0;
  const cabecera = (tam, campos) => { const v = new DataView(new ArrayBuffer(tam)); let o = 0; for (const [n, x] of campos) { n === 4 ? v.setUint32(o, x, true) : v.setUint16(o, x, true); o += n; } return new Uint8Array(v.buffer); };
  for (const [nombre, contenido] of Object.entries(archivos)) {
    const n = cod.encode(nombre), d = typeof contenido === 'string' ? cod.encode(contenido) : contenido;
    const comun = [[2, 20], [2, 0x0800], [2, 0], [2, hora], [2, dia], [4, crc32(d)], [4, d.length], [4, d.length], [2, n.length], [2, 0]];
    partes.push(cabecera(30, [[4, 0x04034b50], ...comun]), n, d);
    central.push(cabecera(46, [[4, 0x02014b50], [2, 20], ...comun, [2, 0], [2, 0], [2, 0], [4, 0], [4, pos]]), n);
    pos += 30 + n.length + d.length;
  }
  const tamC = central.reduce((s, x) => s + x.length, 0), total = central.length / 2;
  const todo = [...partes, ...central, cabecera(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, total], [2, total], [4, tamC], [4, pos], [2, 0]])];
  const salida = new Uint8Array(todo.reduce((s, x) => s + x.length, 0));
  let o = 0; for (const x of todo) { salida.set(x, o); o += x.length; }
  return salida;
}

function generarPaquete(idPerfil, respuestas) {
  const perfil = globalThis.PERFILES[idPerfil], r = limpiar(respuestas);
  const lic = globalThis.LICENCIAS[r.licencia], skill = perfil.SKILLS[r.skill];
  const instrucciones = perfil.instrucciones(r);
  const skillMd = `---\nname: ${skill.id}\ndescription: ${skill.descripcion}\n---\n\n${skill.cuerpo(r)}\n`;
  const html = guia(r, perfil, lic, skill, instrucciones);
  const documentos = perfil.documentos(r);
  const archivos = { 'EMPIEZA_AQUI.html': html, 'INSTRUCCIONES.txt': instrucciones };
  for (const [n, t] of Object.entries(documentos)) archivos[`documentos/${n}`] = t;
  archivos[`skill/${skill.id}.zip`] = crearZip({ [`${skill.id}/SKILL.md`]: skillMd });
  return { nombre: `claude-${idPerfil}-${r.licencia}.zip`, guia: html, instrucciones, skill: { ...skill, md: skillMd }, documentos, archivos, zip: crearZip(archivos) };
}

globalThis.generarPaquete = generarPaquete;
})();
