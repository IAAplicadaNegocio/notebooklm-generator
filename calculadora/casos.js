// Casos de prueba, con empresas ficticias. «leccion» recibe el resultado ya calculado.
globalThis.CASOS = {
  clinicas: {
    nombre: 'Clínicas', titulo: 'Cuatro clínicas dentales', oferta: 'Software de citas con avisos automáticos', tipo: 'software',
    relato: ['«Cada mes, unos 95 pacientes no vienen y no avisan. En cada hueco perdemos unos 60 € de margen.»', '«Entre todas las recepciones se van 180 horas al mes en llamar para confirmar. La hora nos cuesta 19 €.»', '«Si lo cambiamos, damos de baja el programa actual, que son 350 € al mes. Somos 14 personas usándolo.»'],
    propuesta: 'Tu oferta: 4.500 € de implantación y 490 € al mes. Funciona en 2 meses y evita el 45 % del problema.',
    v: { costeHora: 19, usuarios: 14, horas: 180, ventas: 95, margenVenta: 60, sustituye: 350, precio: 4500, cuota: 490, evita: 45, implantacion: 2, espera: 6 },
    leccion: 'Compensa por las citas recuperadas, que son dinero. Las horas de recepción pesan menos: solo una cuarta parte cuenta como ahorro, porque nadie va a cobrar menos.',
    prueba: ['Baja al 35 % lo que evita.', { evita: 35 }],
  },
  fabrica: {
    nombre: 'Fábrica', titulo: 'Fábrica de conservas', oferta: 'Nueva línea de etiquetado', tipo: 'equipo',
    relato: ['«La etiquetadora se para unas 20 horas al mes. Cada hora parada son 380 €.»', '«Salen 240 envases mal etiquetados al mes. Rehacer cada uno cuesta 18 €.»', '«Dedicamos 90 horas al mes a vigilarla y corregirla, a 26 €. La usan 6 personas. Este año no toca; quizá el que viene.»'],
    propuesta: 'Tu oferta: 135.000 €. Funciona en 7 meses y evita el 60 % del problema. El cliente quiere esperar 12 meses.',
    v: { costeHora: 26, usuarios: 6, horas: 90, errores: 240, costeError: 18, paradas: 20, costeParada: 380, precio: 135000, cuota: 0, evita: 60, implantacion: 7, espera: 12 },
    leccion: 'Sale bien sobre el papel, pero basta que un par de cosas se tuerzan para perder dinero. Antes de firmar hay que comprobar dos cosas: cuántas horas se para de verdad y si evitar el 60 % es realista.',
    prueba: ['Baja al 45 % lo que evita.', { evita: 45 }],
  },
  distribuidora: {
    nombre: 'Distribuidora', titulo: 'Distribuidora de recambios', oferta: 'Consultoría de procesos de almacén', tipo: 'servicio',
    relato: ['«Perdemos 220 horas al mes buscando material. La hora nos cuesta 28 €.»', '«Hay unos 30 errores de envío al mes, a 40 € cada uno.»', '«Afecta a 18 personas. No hacemos horas extra ni vamos a despedir a nadie; queremos trabajar más tranquilos.»'],
    propuesta: 'Tu oferta: 32.000 € de proyecto y 900 € al mes de acompañamiento. Dura 4 meses y evita el 30 % del problema.',
    v: { costeHora: 28, usuarios: 18, horas: 220, errores: 30, costeError: 40, precio: 32000, cuota: 900, conversion: 0, evita: 30, implantacion: 4, espera: 6 },
    leccion: 'Casi toda la pérdida son horas, y el propio cliente dice que no se convertirán en dinero. Lo honesto es vender la mejora sin prometer retorno, o proponer algo mucho más pequeño.',
    prueba: ['Supón que esas horas sí se pagan como extra, y ofrece un proyecto de 9.000 € en 2 meses, sin cuota.', { conversion: 100, precio: 9000, cuota: 0, implantacion: 2 }],
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.CASOS;
