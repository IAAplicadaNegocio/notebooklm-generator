# Empieza aquí · Ventas B2B

**Licencia:** individual (Pro, Max o Ultra) · **Tiempo:** unos 30 minutos · **Menús revisados:** 29 de diciembre de 2026

Los nombres de menú pueden variar: Claude está desplegando cambios por fases. Entre paréntesis tienes el nombre en inglés.

## Antes de empezar

1. Abre **Configuración > Privacidad** (*Settings > Privacy*) y desactiva la opción de ayudar a mejorar los modelos (*Help improve…*). En los planes individuales esta decisión es tuya.
2. Pregunta en tu empresa si puedes usar una cuenta individual con información de trabajo.
3. En **Configuración > Capacidades** (*Settings > Capabilities*), activa la creación de archivos y ejecución de código (*Code execution and file creation* o *Create and edit files*). La skill la necesita.

## Paso 1 · Crea el proyecto

1. Abre [Proyectos](https://claude.ai/projects) y pulsa **Nuevo proyecto** (*New project*).
2. Llámalo «Ventas · Embalajes Arcón».
3. Si aparece **Project coordinator**, desactívalo. Así creas un proyecto clásico, el tipo para el que está escrito este paquete.

## Paso 2 · Pega las instrucciones

1. Pulsa **Establecer instrucciones** (*Set project instructions*).
2. Copia todo el contenido de `INSTRUCCIONES.md`, pégalo y guarda.

## Paso 3 · Sube los documentos

1. Lee `SEMAFORO_DATOS.md`.
2. Pulsa **+** en la zona de archivos y sube los tres documentos de `documentos/`.
3. Añade tu catálogo y una propuesta sin datos de clientes.

## Paso 4 · Instala la skill

1. Abre **Plugins** en la barra lateral y pulsa **Añadir > Subir plugin** (*Add > Upload plugin*).
2. Elige `skill/preparar-reunion-comercial.zip`, sin descomprimirlo.
3. Comprueba que aparece activada.

Si en tu barra ves **Personalizar** (*Customize*), entra en **Skills > + > Crear skill > Subir una skill** (*Create skill > Upload a skill*).

## Paso 5 · Haz la entrevista inicial

Abre una conversación dentro del proyecto y pega el prompt 1 de `PRIMEROS_PROMPTS.md`. Al terminar, sustituye los tres documentos por las versiones completas.

## Paso 6 · Comprueba que funciona

Haz las tres pruebas de `PRUEBA_DE_CALIDAD.md`. No lo uses con clientes hasta que las supere.

## Paso 7 · Automatiza la revisión de los lunes (opcional)

Abre [Conectores](https://claude.ai/customize/connectors), elige Google Drive o Microsoft 365, pulsa **Conectar** (*Connect*) e inicia sesión. Si es una cuenta de Microsoft de empresa, puede hacer falta que la autorice tu departamento de informática.

Después sigue `TAREA_PROGRAMADA.md`.

## Compartirlo con tu equipo

Los proyectos no se comparten en los planes individuales. Puedes pasar este paquete a un compañero para que lo monte en su cuenta, sin documentos de clientes dentro.

## Qué modelo elegir

En su versión más reciente: **Sonnet** para el trabajo diario y **Opus** para análisis complejos. Fable consume créditos de uso aparte en Pro y tiene un límite semanal propio en Max.
