// Lo que cambia según la licencia. Al revisar los menús de Claude, actualiza este archivo y la fecha.
globalThis.MENUS_REVISADOS = '29 de diciembre de 2026';

globalThis.LICENCIAS = {
  individual: {
    nombre: 'Individual (Pro, Max o Ultra)',
    antes: `1. Abre **Configuración > Privacidad** (*Settings > Privacy*) y desactiva la opción de ayudar a mejorar los modelos (*Help improve…*). En los planes individuales, esta decisión es tuya.
2. Pregunta en tu empresa si puedes usar una cuenta individual con información de trabajo.
3. En **Configuración > Capacidades** (*Settings > Capabilities*), activa la creación de archivos y ejecución de código (*Code execution and file creation* o *Create and edit files*). La skill la necesita.`,
    privado: '',
    skill: (zip) => `1. Abre **Plugins** en la barra lateral y pulsa **Añadir > Subir plugin** (*Add > Upload plugin*).
2. Elige \`${zip}\`, sin descomprimirlo. Está en la carpeta \`skill\`.
3. Comprueba que aparece activada.

Si en tu barra ves **Personalizar** (*Customize*), entra en **Skills > + > Crear skill > Subir una skill** (*Create skill > Upload a skill*).`,
    conector: (h) => `Abre [Conectores](https://claude.ai/customize/connectors), elige ${h}, pulsa **Conectar** (*Connect*) e inicia sesión. Si es una cuenta de empresa, puede que tenga que autorizarla tu departamento de informática.`,
    compartir: 'Los proyectos no se comparten en los planes individuales. Un compañero puede generar su propio paquete en la misma web.',
    modelo: 'En su versión más reciente: **Sonnet** para el trabajo diario y **Opus** para análisis complejos. Fable consume créditos de uso aparte en Pro y tiene un límite semanal propio en Max.',
    semaforo: {
      intro: 'En los planes individuales, tus conversaciones pueden usarse para entrenar modelos **si no lo desactivas**. Hazlo antes de subir nada: **Configuración > Privacidad**.',
      preparar: `| Nombres y correos de clientes | «Cliente A», «directora de compras» |
| Notas de reuniones y Excel de oportunidades | Quita nombres de personas, teléfonos y correos |
| Propuestas | Quita el cliente y las condiciones particulares |
| Precios y márgenes | Consulta antes en tu empresa; usa porcentajes o rangos |`,
      cuidado: 'Conectar tu correo o tus archivos da a Claude acceso a datos sin anonimizar. Hazlo solo si tu empresa lo permite con una cuenta individual.',
    },
  },
  team: {
    nombre: 'Team',
    antes: `Pide a la persona propietaria de la organización (*Owner*) que confirme:

- La ejecución de código en la nube y las skills están activadas: **Configuración de la organización > Plugins y skills > Política** (*Organization settings > Plugins & skills > Policy*).
- Tu herramienta de archivos está habilitada en **Conectores**. Microsoft 365 necesita además el consentimiento de quien administra Microsoft en tu empresa.

La experiencia separada de Chat y Cowork termina el 1 de febrero de 2027. Si aún ves las dos opciones, monta el proyecto en Chat.`,
    privado: '\n4. Elige **Mantener privado** (*Keep it private*). Lo compartirás cuando pase las pruebas.',
    skill: (zip) => `**Solo para ti:** abre **Plugins** en la barra lateral, pulsa **Añadir > Subir plugin** (*Add > Upload plugin*) y elige \`${zip}\`, sin descomprimirlo. Está en la carpeta \`skill\`. Si ves **Personalizar** (*Customize*), entra en **Skills > + > Crear skill > Subir una skill**.

**Para todo el equipo:** la persona propietaria la sube en **Configuración de la organización > Plugins y skills > Añadir > Subir una skill** (*Add > Upload a skill*). Llega a todos al momento, así que prueba antes la versión individual.`,
    conector: (h) => `Abre [Conectores](https://claude.ai/customize/connectors), elige ${h} e inicia sesión con tu cuenta de trabajo. Cada persona conecta la suya.`,
    compartir: `Cuando pase las pruebas, abre el proyecto, pulsa **Compartir proyecto** (*Share project*) y añade a tus compañeros. Da **Puede ver** (*Can view*) a la mayoría y **Puede editar** (*Can edit*) solo a quien mantenga las instrucciones.

Antes de compartir, revisa que todos puedan ver los documentos que has subido.`,
    modelo: 'En su versión más reciente: **Sonnet** para el trabajo diario y **Opus** para análisis complejos. Fable está incluido solo en los puestos Premium, con límite semanal propio.',
    semaforo: {
      intro: 'En Team, tus datos **no se usan para entrenar modelos por defecto**. Eso no autoriza a subir cualquier cosa: sigue la política de tu empresa.',
      preparar: `| Contactos profesionales de clientes | Solo los necesarios, y si tu empresa lo ha autorizado |
| Notas de reuniones y Excel de oportunidades | Quita comentarios personales |
| Propuestas y contratos | Comprueba si hay un acuerdo de confidencialidad |
| Precios y márgenes | Solo en proyectos cuyos miembros puedan verlos |`,
      cuidado: 'Un documento subido a un proyecto compartido queda al alcance de sus miembros. Revisa la lista antes de subirlo.',
    },
  },
  enterprise: {
    nombre: 'Enterprise',
    antes: `Habla con quien administra Claude en tu empresa. Las funciones dependen de tu rol, así que confirma que tienes:

- Proyectos, y permiso para compartirlos si lo necesitas.
- Ejecución de código en la nube y skills.
- El conector de tu herramienta de archivos.
- Cowork en la nube, si vas a programar tareas: viene desactivado por defecto.

Pregunta también por la política interna de datos: manda sobre esta guía.`,
    privado: '\n4. Elige **Mantener privado** (*Keep it private*). Lo compartirás cuando pase las pruebas.',
    skill: (zip) => `**Solo para ti:** abre **Plugins** en la barra lateral, pulsa **Añadir > Subir plugin** (*Add > Upload plugin*) y elige \`${zip}\`, sin descomprimirlo. Está en la carpeta \`skill\`. Si no ves la opción, tu organización puede haber desactivado las skills de usuario.

**Para tu organización o un grupo:** pide a administración que la revise y la distribuya desde **Configuración de la organización > Plugins y skills** (*Organization settings > Plugins & skills*).`,
    conector: (h) => `Abre [Conectores](https://claude.ai/customize/connectors), elige ${h} e inicia sesión con tu cuenta de trabajo. Si no aparece, solicítalo a administración.`,
    compartir: `Cuando pase las pruebas, y si tu organización lo permite, abre el proyecto y pulsa **Compartir proyecto** (*Share project*). Da **Puede ver** (*Can view*) a la mayoría y **Puede editar** (*Can edit*) solo a quien mantenga las instrucciones.

Antes de compartir, revisa que todos puedan ver los documentos que has subido.`,
    modelo: 'En su versión más reciente: **Sonnet** para el trabajo diario y **Opus** para análisis complejos, si tu organización los tiene habilitados. El uso se factura por consumo: reserva los modelos más potentes para lo que lo necesite.',
    semaforo: {
      intro: 'En Enterprise, tus datos **no se usan para entrenar modelos por defecto**. La política interna de tu empresa manda sobre esta tabla.',
      preparar: `| Contactos profesionales de clientes | Solo los necesarios y según la política interna |
| Notas de reuniones y Excel de oportunidades | Quita comentarios personales |
| Propuestas y contratos | Comprueba la clasificación del documento y los acuerdos de confidencialidad |
| Precios y márgenes | Solo en proyectos cuyos miembros puedan verlos |`,
      cuidado: 'Usa solo conectores autorizados por tu organización. Un documento subido a un proyecto compartido queda al alcance de sus miembros.',
    },
  },
};
