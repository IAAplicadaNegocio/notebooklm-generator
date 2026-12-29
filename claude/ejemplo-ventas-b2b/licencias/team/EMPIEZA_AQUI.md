# Empieza aquí · Ventas B2B

**Licencia:** Team · **Tiempo:** unos 30 minutos · **Menús revisados:** 29 de diciembre de 2026

Los nombres de menú pueden variar: Claude está desplegando cambios por fases. Entre paréntesis tienes el nombre en inglés.

## Antes de empezar

Pide a la persona propietaria de la organización (*Owner*) que confirme:

- La ejecución de código en la nube y las skills están activadas: **Configuración de la organización > Plugins y skills > Política** (*Organization settings > Plugins & skills > Policy*).
- Google Drive o Microsoft 365 está habilitado en **Conectores**. Microsoft 365 necesita además el consentimiento de quien administra Microsoft en tu empresa.

La experiencia separada de Chat y Cowork termina el 1 de febrero de 2027. Si aún ves las dos opciones, monta el proyecto en Chat.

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

**Solo para ti:** abre **Plugins** en la barra lateral, pulsa **Añadir > Subir plugin** (*Add > Upload plugin*) y elige `skill/preparar-reunion-comercial.zip`, sin descomprimirlo. Si ves **Personalizar** (*Customize*), entra en **Skills > + > Crear skill > Subir una skill**.

**Para todo el equipo:** la persona propietaria la sube en **Configuración de la organización > Plugins y skills > Añadir > Subir una skill** (*Add > Upload a skill*). Llega a todos al momento, así que prueba antes la versión individual.

## Paso 5 · Haz la entrevista inicial

Abre una conversación dentro del proyecto y pega el prompt 1 de `PRIMEROS_PROMPTS.md`. Al terminar, sustituye los tres documentos por las versiones completas.

## Paso 6 · Comprueba que funciona

Haz las tres pruebas de `PRUEBA_DE_CALIDAD.md`. No lo uses con clientes hasta que las supere.

## Paso 7 · Automatiza la revisión de los lunes (opcional)

Abre [Conectores](https://claude.ai/customize/connectors), elige Google Drive o Microsoft 365 e inicia sesión con tu cuenta de trabajo. Cada persona conecta la suya.

Después sigue `TAREA_PROGRAMADA.md`.

## Compartirlo con tu equipo

Cuando pase las pruebas, abre el proyecto, pulsa **Compartir proyecto** (*Share project*) y añade a tus compañeros. Da **Puede ver** (*Can view*) a la mayoría y **Puede editar** (*Can edit*) solo a quien mantenga las instrucciones.

Antes de compartir, revisa que todos puedan ver los documentos que has subido.

## Qué modelo elegir

En su versión más reciente: **Sonnet** para el trabajo diario y **Opus** para análisis complejos. Fable está incluido solo en los puestos Premium, con límite semanal propio.
