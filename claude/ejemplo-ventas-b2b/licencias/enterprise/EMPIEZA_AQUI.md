# Empieza aquí · Ventas B2B

**Licencia:** Enterprise · **Tiempo:** unos 30 minutos · **Menús revisados:** 29 de diciembre de 2026

Los nombres de menú pueden variar: Claude está desplegando cambios por fases. Entre paréntesis tienes el nombre en inglés.

## Antes de empezar

Habla con quien administra Claude en tu empresa. Las funciones dependen de tu rol, así que confirma que tienes:

- Proyectos, y permiso para compartirlos si lo necesitas.
- Ejecución de código en la nube y skills.
- El conector de Google Drive o Microsoft 365.
- Cowork en la nube, si vas a usar la tarea programada: viene desactivado por defecto.

Pregunta también por la política interna de datos: manda sobre este paquete.

## Paso 1 · Crea el proyecto

1. Abre [Proyectos](https://claude.ai/projects) y pulsa **Nuevo proyecto** (*New project*).
2. Llámalo «Ventas · Embalajes Arcón».
3. Si aparece **Project coordinator**, desactívalo. Así creas un proyecto clásico, el tipo para el que está escrito este paquete.
4. Elige **Mantener privado** (*Keep it private*). Lo compartirás cuando pase las pruebas.

## Paso 2 · Pega las instrucciones

1. Pulsa **Establecer instrucciones** (*Set project instructions*).
2. Copia todo el contenido de `INSTRUCCIONES.md`, pégalo y guarda.

## Paso 3 · Sube los documentos

1. Lee `SEMAFORO_DATOS.md`.
2. Pulsa **+** en la zona de archivos y sube los tres documentos de `documentos/`.
3. Añade tu catálogo y una propuesta sin datos de clientes.

## Paso 4 · Instala la skill

**Solo para ti:** abre **Plugins** en la barra lateral, pulsa **Añadir > Subir plugin** (*Add > Upload plugin*) y elige `skill/preparar-reunion-comercial.zip`, sin descomprimirlo. Si no ves la opción, tu organización ha desactivado las skills de usuario.

**Para tu organización o un grupo:** pide a administración que la revise y la distribuya desde **Configuración de la organización > Plugins y skills** (*Organization settings > Plugins & skills*). Para asignarla a un grupo hay que incluirla en un plugin.

## Paso 5 · Haz la entrevista inicial

Abre una conversación dentro del proyecto y pega el prompt 1 de `PRIMEROS_PROMPTS.md`. Al terminar, sustituye los tres documentos por las versiones completas.

## Paso 6 · Comprueba que funciona

Haz las tres pruebas de `PRUEBA_DE_CALIDAD.md`. No lo uses con clientes hasta que las supere.

## Paso 7 · Automatiza la revisión de los lunes (opcional)

Abre [Conectores](https://claude.ai/customize/connectors), elige la herramienta autorizada e inicia sesión con tu cuenta de trabajo. Si no aparece, solicítala a administración.

Después sigue `TAREA_PROGRAMADA.md`.

## Compartirlo con tu equipo

Cuando pase las pruebas y si tu organización lo permite, abre el proyecto y pulsa **Compartir proyecto** (*Share project*). Da **Puede ver** (*Can view*) a la mayoría y **Puede editar** (*Can edit*) solo a quien mantenga las instrucciones.

Antes de compartir, revisa que todos puedan ver los documentos que has subido.

## Qué modelo elegir

En su versión más reciente: **Sonnet** para el trabajo diario y **Opus** para análisis complejos, si tu organización los tiene habilitados. El uso se factura por consumo: reserva los modelos más potentes para lo que lo necesite.
