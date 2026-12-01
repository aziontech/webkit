import { en, type Messages } from './i18n'

export const es: Messages = {
  ...en,
  guides: 'Guías',
  viewport: 'Ventana',
  viewportMobile: 'Móvil',
  viewportTablet: 'Tableta',
  viewportDesktop: 'Escritorio',
  viewportFull: 'Completa',
  components: 'Componentes',
  blocks: 'Bloques',
  foundations: 'Fundamentos',
  patterns: 'Patrones',
  patternsLead:
    'Cómo construir cada tipo de pantalla: formularios, tablas, estados, errores, navegación y textos. Cada página es el mismo archivo que lee un agente de IA.',
  patternGroups: {
    screens: 'Pantallas enteras',
    forms: 'Formularios y creación',
    data: 'Datos',
    feedback: 'Feedback y estados',
    navigation: 'Navegación y diseño',
    content: 'Contenido',
    ai: 'IA',
    azion: 'APIs de Azion'
  },
  search: 'Buscar',
  searchPlaceholder: 'Buscar componentes, patrones, bloques y fundamentos…',
  noResults: 'Nada coincide con esa búsqueda.',
  openNavigation: 'Abrir navegación',
  navigation: 'Documentación',
  siteHeader: 'Sitio',
  sections: 'Secciones',
  onThisPage: 'En esta página',
  theme: 'Tema',
  language: 'Idioma',
  direction: 'Dirección del texto',
  demoLanguage: 'Idioma de la demostración',
  demoDirection: 'Dirección de la demostración',
  demoLocaleNote:
    'El bloque de inicio de sesión dentro de ConfigProvider: su texto y todo texto de Azion UI siguen el idioma.',
  demoDirectionNote:
    'El bloque de inicio de sesión dentro de ConfigProvider: cada lado, espacio y flecha se refleja con la dirección. El texto sigue en inglés, y cada línea conserva su propia dirección, como hace dir="auto" con el texto del usuario.',
  keyTableTitle: 'Teclas por plataforma',
  keyTableNote:
    'El mismo atajo en cada pantalla de la consola. Los teclados Apple usan Command donde Windows, Linux y ChromeOS usan Ctrl.',
  keyShortcuts: 'Atajos de teclado en este sitio',
  keyShortcutsNote:
    'Desactivados, ningún atajo de este sitio y de sus ejemplos funciona y las pistas de teclas desaparecen, como en una app que pasa keyboardShortcuts a ConfigProvider.',
  keyAction: 'Acción',
  keyApple: 'macOS',
  keyOther: 'Windows, Linux y ChromeOS',
  keyClose: 'Cerrar la capa superior (menú, diálogo, panel lateral)',
  keySubmit: 'Enviar un formulario corto de una línea',
  keySubmitMultiline: 'Enviar desde un área de texto o el editor de código',
  keySave: 'Guardar una página que tiene barra de guardado',
  keyPalette: 'Abrir la paleta de comandos',
  keySearch: 'Enfocar el campo de búsqueda de la página',
  keyHelp: 'Listar los atajos de esta pantalla',
  keyMove: 'Moverse entre las filas de una lista o tabla',
  keyOpen: 'Abrir la fila enfocada',
  keySelect: 'Seleccionar la fila enfocada',
  keyDelete: 'Eliminar la fila enfocada, después de preguntar',
  rightToLeft: 'Derecha a izquierda',
  leftToRight: 'Izquierda a derecha',
  github: 'Azion UI en GitHub',
  newTab: '(se abre en una pestaña nueva)',
  footer: 'Pie de página',
  footerAzionUi: 'Azion UI',
  siteName: 'Design',
  siteTitle: 'Azion Design',
  footerAzion: 'Azion',
  footerGithub: 'GitHub',
  footerNpm: 'npm',
  footerAzionDocs: 'Documentación de Azion',
  footerConsole: 'Azion Console',
  home: 'Inicio de Azion Design',
  examples: 'Ejemplos',
  preview: 'Vista previa',
  code: 'Código',
  subcomponents: 'Subcomponentes',
  name: 'Nombre',
  type: 'Tipo',
  default: 'Predeterminado',
  description: 'Descripción',
  scope: 'Alcance',
  whenToUse: 'Cuándo usar',
  whenNotToUse: 'Cuándo no usar',
  do: 'Haz',
  dont: 'No hagas',
  related: 'Relacionados',
  accessibility: 'Accesibilidad',
  rightToLeftSection: 'Derecha a izquierda',
  howItIsBuilt: 'Cómo está construido',
  moreExamples: 'Más ejemplos',
  jumpToCategory: 'Ir a una categoría',
  copyForAi: 'Copiar para IA',
  viewMarkdown: 'Ver en Markdown',
  copied: 'Copiado',
  install: 'Añadir al proyecto',
  states: 'Estados',
  stabilityPreview: 'Vista previa',
  previewNote:
    'Vista previa: la API todavía puede cambiar en una versión minor hasta que se marque como GA.',
  previewLink: 'Cómo funcionan vista previa y GA',
  guidelines: 'Pautas',
  openInNewTab: 'Abrir en una pestaña nueva',
  usedComponents: 'Hecho con',
  anatomy: 'Bloques de construcción',
  writing: 'Textos',
  light: 'Claro',
  dark: 'Oscuro',
  value: 'Valor',
  notFound: 'Página no encontrada',
  notFoundLead: 'No hay ninguna página en esta dirección.',
  backHome: 'Volver al inicio',
  filter: 'Filtrar',
  count: 'elementos',
  assets: 'Recursos',
  icons: 'Iconos',
  start: 'Inicio',
  homeNav: 'Inicio',
  gettingStarted: 'Primeros pasos',
  copiedValue: 'Copiado al portapapeles',
  copyFailed: 'No se pudo copiar',
  usage: 'Uso',
  usedBy: 'Usado por',
  playMotion: 'Reproducir {name}',
  stopMotion: 'Detener {name}',
  reducedMotion: 'El movimiento está reducido en este dispositivo.',
  cssVariable: 'Variable CSS',
  live: 'Activo',
  referenceOnly: 'Solo referencia',
  architectureTitle: 'Tres capas de tokens',
  architectureLead:
    'Los componentes solo leen la capa semántica, así que un cambio de tema repinta todas las pantallas.',
  layerPrimitivesTitle: 'Primitivos',
  layerPrimitivesText: 'Paletas, radios, tipografía y efectos en bruto. Iguales en todo tema.',
  layerThemeTitle: 'Tema',
  layerThemeText:
    'Roles claros y oscuros hechos con los primitivos: superficies, texto, bordes, estado.',
  layerSemanticTitle: 'Semántica',
  layerSemanticText:
    'Paquetes responsivos que usan los componentes: estilos de texto y el ritmo de espaciado.',
  semanticColors: 'Colores semánticos',
  primitivePalette: 'Paleta primitiva',
  primitivePaletteLead:
    'Las escalas en bruto detrás del tema. Léelas como referencia; aplica estilos con los tokens semánticos.',
  playgroundTitle: 'Explorador de colores',
  playgroundLead: 'Elige un token para verlo en grande, con el token que forma pareja con él.',
  category: 'Categoría',
  categoryTheme: 'Tema',
  categoryBackground: 'Fondo',
  categoryText: 'Texto',
  categoryBorder: 'Borde',
  sample: 'Muestra',
  sampleHeading: 'Publica cerca de tus usuarios',
  sampleParagraph:
    'Las aplicaciones se ejecutan en el nodo de borde más cercano, así cada solicitud se responde cerca de quien la hace.',
  sampleLabel: 'Nombre del workload',
  sampleButton: 'Publicar ahora',
  sampleLink: 'Lee la documentación',
  sampleTag: 'Producción',
  sampleOverline: 'Notas de versión',
  fontFamilies: 'Familias tipográficas',
  fontWeights: 'Pesos',
  typeStyles: 'Estilos de texto',
  typeStylesLead: 'Cada estilo es una clase. Agrupados por función, de mayor a menor.',
  radiusScale: 'Escala de radio',
  radiusScaleLead: 'Los radios primitivos. Los componentes leen los tokens de forma de abajo.',
  shapeTokens: 'Tokens de forma',
  shapeTokensLead: 'El radio semántico de cada tipo de superficie.',
  boxShadows: 'Elevación',
  dropShadows: 'Sombras proyectadas',
  insetShadows: 'Sombras internas',
  easing: 'Curvas',
  duration: 'Duración',
  animations: 'Animaciones',
  animationsLead: 'Las utilidades animate-* del catálogo y cuándo usar cada una.',
  sampleText: 'El borde es donde están tus usuarios',
  spacingRhythm: 'Ritmo semántico',
  spacingRhythmLead:
    'Cada paso crece con la pantalla. El valor vigente en este ancho queda marcado.',
  spacingScale: 'Escala numérica',
  iconsSearch: 'Buscar iconos',
  iconsSize: 'Tamaño de la vista previa',
  iconsAzion: 'Azion',
  iconsAzionLead:
    'Los productos propios de Azion, sus partes, la plataforma, las soluciones y los servicios.',
  iconsInterface: 'Interfaz',
  iconsInterfaceLead:
    'Glifos genéricos que nombran una acción, un objeto o un estado, nunca un producto.',
  iconsExternal: 'Externos',
  iconsExternalLead:
    'Logos de otras empresas y proyectos, usados solo para nombrar a ese tercero. Los logos de color conservan sus propios colores.',
  iconsColor: 'color',
  iconCategories: {
    product: 'Productos',
    feature: 'Funciones de producto',
    platform: 'Plataforma',
    solution: 'Soluciones',
    service: 'Servicios',
    arrow: 'Flechas',
    action: 'Acciones',
    status: 'Estado',
    file: 'Archivos',
    media: 'Multimedia',
    communication: 'Comunicación',
    commerce: 'Comercio',
    person: 'Personas',
    device: 'Dispositivos',
    data: 'Datos',
    layout: 'Diseño',
    object: 'Objetos',
    git: 'Git',
    framework: 'Frameworks',
    'ai-model': 'Modelos de IA',
    'ai-tool': 'Herramientas de IA',
    'developer-tool': 'Herramientas de desarrollo',
    database: 'Bases de datos',
    cms: 'Gestión de contenido',
    observability: 'Observabilidad y datos',
    identity: 'Identidad e inicio de sesión',
    security: 'Servicios de seguridad',
    language: 'Lenguajes',
    'online-service': 'Servicios en línea'
  } as Record<string, string>,
  iconsEmpty: 'Ningún icono coincide con esa búsqueda',
  iconsEmptyLead: 'Prueba otro nombre o palabra clave.',
  iconsCopy: 'Copiar la clase',
  assetsLead: 'Las versiones de la marca, ilustraciones de producto e iconos que trae Azion UI.',
  brand: 'Marca',
  brandLead:
    'Las versiones de la marca Azion de Brand. Mantén la marca limpia y sin cambios, y elige la versión que cabe en el espacio.',
  brandDefault: 'El logotipo AZION, para la mayoría de las superficies.',
  brandReduced: 'El glifo A, para espacios pequeños como avatares y favicons.',
  brandExtended: 'El logotipo con el lema de tecnologías.',
  brandTagline: 'El logotipo junto al eslogan, para piezas que presentan a Azion.',
  brandPaletteSwatches: 'Muestras',
  brandPalettePairings: 'Combinaciones verificadas',
  brandPalettePairingsLead:
    'Cada color de texto sobre su fondo, con su relación de contraste. El texto corrido necesita 4,5:1 y el texto grande 3:1.',
  brandPaletteOn: 'Sobre',
  brandPaletteMarks: 'Marcas',
  brandPaletteBody: 'texto corrido',
  brandPaletteLarge: 'solo texto grande',
  illustrations: 'Ilustraciones',
  illustrationsLead:
    'Escenas de producto en SVG en línea, repintadas por el tema. Pasa el nombre a Illustration.',
  iconsAssetLead: 'Todas las clases de @aziontech/icons, con búsqueda y clic para copiar.',
  iconsLead:
    'Todos los iconos de @aziontech/icons, agrupados en productos y plataforma Azion, glifos de interfaz y logos de terceros. Selecciona uno para copiarlo.',
  brandOnDark: 'Sobre oscuro',
  brandOnLight: 'Sobre blanco',
  brandTreatments: 'Versiones en un color',
  brandTreatmentsLead:
    'Para impresión en un color, un documento o una página de socio que pide el logo negro o blanco. Define treatment en Brand; nunca cambies el color de una copia.',
  brandMonochrome: 'Monocromo: negro sobre blanco, blanco sobre oscuro.',
  brandKnockout: 'Calado: sobre un fondo naranja.',
  openIcons: 'Abrir la galería de iconos',
  homeTitle: 'El design system de Azion, hecho para IA.',
  homeNote:
    'El prompt instala Azion UI y ejecuta init, así tu agente de código recibe el servidor MCP, la guía y el lint.',
  homeLead:
    'Componentes, bloques, patrones y fundamentos para Azion Console, la documentación y el sitio. Tu agente de IA lee el mismo catálogo que recorres aquí, y agentes de IA construyen el propio Azion UI.',
  startWithAgents: 'Empezar con agentes',
  pathsTitle: 'Empieza por tu rol',
  pathsLead:
    'Entrega el trabajo a tu agente de código, o elige tu camino: construye una app con Azion UI, o mejora Azion UI.',
  pathBuildTitle: 'Empieza a construir',
  pathBuildBody:
    'Instala los paquetes, ejecuta npx @aziontech/ui init y arma tus pantallas con bloques y componentes. Tu agente de IA recibe el servidor MCP, las pautas y el lint en el mismo paso.',
  pathBuildLink: 'Primeros pasos',
  pathContributeTitle: 'Empieza a contribuir',
  pathContributeBody:
    'Azion UI lo construyen agentes de IA. Abres una issue en GitHub; los agentes investigan, escriben la spec, un segundo agente la revisa, construyen, ejecutan cada verificación y la revisión de UI y abren el pull request. Sin archivo de diseño, sin componentes hechos a mano.',
  pathContributeLink: 'Cómo se construye Azion UI',
  forAi: 'Azion UI para IA',
  aiNav: 'Para IA',
  aiPageSummary:
    'El servidor MCP, el comando de configuración, las pautas que leen los agentes, las verificaciones que pasan y cómo los agentes construyen el propio Azion UI.',
  aiTitle: 'Tu agente de IA lee el mismo Azion UI que tú',
  aiLead:
    'Este sitio es la mitad. La otra mitad es para agentes de IA: un servidor que consultan, pautas que cargan y verificaciones que mantienen su código en el estándar.',
  aiMcpTitle: 'Servidor MCP',
  aiMcpBody:
    '@aziontech/ui-mcp responde search_blocks, get_component, list_tokens y validate_usage desde el catálogo de la versión instalada.',
  aiInitTitle: 'Un comando de configuración',
  aiInitBody:
    'npx @aziontech/ui init configura el servidor MCP, el lint, el tema y las instrucciones del agente en AGENTS.md.',
  aiGuidanceTitle: 'Skills, reglas y patrones',
  aiGuidanceBody:
    'Las pautas de este sitio van en Markdown dentro del paquete, así el agente lee el patrón de la tarea antes de escribir una línea.',
  aiChecksTitle: 'Verificaciones que sostienen el estándar',
  aiChecksBody:
    'Los presets de lint, azion-ui doctor y azion-ui check fallan el build ante un import erróneo, un color crudo o una etiqueta que falta.',
  aiAgentTitle: 'Configura tu agente con un prompt',
  aiAgentBody:
    'Pégalo en Claude Code, Cursor, Codex o ChatGPT. Instala Azion UI y ejecuta init, así el agente conoce los componentes desde la primera pantalla.',
  aiAgentAside: '¿Quieres ver los detalles antes?',
  aiAgentAction: 'Leer Azion UI para IA',
  exploreTitle: 'Explora Azion Design',
  exploreLead: 'Todo lo que tiene el sistema, para personas y para agentes.',
  exploreFoundations:
    'Tokens, color, tipografía, idiomas, derecha a izquierda, accesibilidad y teclado.',
  exploreComponents:
    'Todos los componentes por categoría, renderizados en vivo desde su primer ejemplo.',
  explorePatterns: 'Cómo construir formularios, tablas, errores, estados y navegación.',
  exploreBlocks: 'Pantallas enteras hechas con los componentes, en un marco redimensionable.',
  exploreAssets: 'Las versiones de la marca, ilustraciones de producto e iconos.',
  exploreAi: 'El servidor MCP, el comando de configuración y cómo los agentes construyen Azion UI.',
  whyTitle: 'Un kit impulsa todas las interfaces de Azion',
  whyLead:
    '{components} componentes, {examples} ejemplos en vivo y {blocks} bloques: las mismas piezas del Azion Console, moldeadas por los equipos que las usan cada día.',
  whyQualityTitle: 'Diseñado para calidad y velocidad',
  whyQualityBody:
    'Fundamentos fiables y una velocidad que se nota. Los equipos dejan de rehacer lo básico y entregan lo que importa.',
  whyPeopleTitle: 'Hecho por quienes lo usan',
  whyPeopleBody:
    'Los equipos que construyen en Azion piden lo que necesitan, y los agentes lo construyen con un flujo revisado. Mejora cada vez que se usa en el producto real.',
  whyNextTitle: 'Listo para lo que viene',
  whyNextBody:
    'Fundamentos con criterio y patrones componibles, para que el sistema siga el ritmo del oficio.',
  openComponent: 'Abrir',
  categoryLeadOne: '{count} componente',
  categoryLead: '{count} componentes',
  componentsLead: '{count} componentes, cada uno con sus ejemplos, API y pautas.',
  blocksLead:
    '{count} pantallas y fragmentos, cada uno con sus estados, código y pautas. Copia uno con {command}.',
  copyPageTip: 'Copia esta página en Markdown, lista para pegar en un asistente.',
  copyBlockTip: 'Copia este bloque en Markdown, listo para pegar en un asistente.',
  areaBrand: 'Marca',
  areaContent: 'Contenido',
  areaProductUi: 'UI de producto',
  areaWebsite: 'Sitio web',
  areaTemplates: 'Plantillas',
  areaTeamOnly: 'Solo para el equipo de Azion',
  brandIntro: 'Quién es Azion, visualmente.',
  contentIntro: 'Cómo escribe Azion.',
  foundationsIntro: 'La base visual y de comportamiento que comparte cada superficie.',
  productUiIntro: 'Azion UI, la biblioteca con la que se construye Azion Console.',
  websiteIntro: 'Cómo construir azion.com y el sitio de la documentación.',
  templatesIntro: 'Presentaciones y documentos, solo para el equipo de Azion.',
  templatesComingSoon: 'Próximamente, para el equipo de Azion',
  comingSoon: 'Próximamente',
  plannedNote:
    'Esta página se está escribiendo. Su dirección y su lugar en el menú no van a cambiar.',
  aiBrandContentTitle: 'Marca y contenido para agentes',
  aiBrandContentLead:
    'Cómo el servidor MCP también responde preguntas de marca y de redacción, como el uso del logo, los nombres de productos y la voz, cuando las páginas de Marca y Contenido estén escritas.',
  planned: {
    brandOverview: {
      title: 'Resumen',
      summary: 'Quién es Azion, visualmente.',
      lead: 'Lo que representa la marca en pocas líneas, sus elementos clave de un vistazo y un enlace a cada página de la marca y a las descargas.'
    },
    brandColor: {
      title: 'Color',
      summary: 'La paleta de la marca para marketing e impresión.',
      lead: 'La paleta de la marca: el naranja del logo, los grises, el naranja oscuro, el lavanda y los negros, para qué sirve cada uno en marketing e impresión, y cómo se corresponde cada uno con los tokens de color del producto en Fundamentos.'
    },
    brandTypography: {
      title: 'Tipografía',
      summary: 'Las fuentes de la marca para titulares e impresión.',
      lead: 'Las fuentes de la marca, los tamaños para titulares e impresión, y su relación con la tipografía del producto, Rubik y Roboto Mono.'
    },
    brandPartners: {
      title: 'Socios y co-branding',
      summary: 'Cómo va el logo de Azion junto a otro logo.',
      lead: 'Cómo va el logo de Azion junto al logo de un socio o cliente, la firma extendida con technologies para documentos administrativos y la firma con el eslogan.'
    },
    brandDownloads: {
      title: 'Descargas',
      summary: 'El paquete de logos y los valores de color.',
      lead: 'El paquete de logos en SVG y PNG y un archivo con los valores de color. Las fuentes de la marca se suman si su licencia permite la descarga pública; si no, quedan en Plantillas.'
    },
    contentVoice: {
      title: 'Voz y tono',
      summary: 'Cómo suena Azion.',
      lead: 'Cómo suena Azion, y cómo cambia el tono entre una página de lanzamiento, un error y una respuesta de soporte, con pares de Hacer y No hacer.'
    },
    contentMessages: {
      title: 'Mensajes y errores',
      summary: 'Las palabras de errores, estados vacíos, confirmaciones y toasts.',
      lead: 'Cómo redactar errores, estados vacíos, confirmaciones y toasts. Dónde va cada mensaje sigue en el patrón de Errores de UI de producto; esta página trata de las palabras.'
    },
    contentGlossary: {
      title: 'Glosario y traducción',
      summary: 'Cómo escribe Azion los términos técnicos que más usa.',
      lead: 'Los términos aprobados en inglés, portugués y español, y las palabras que conviene evitar.'
    },
    contentMessaging: {
      title: 'Mensaje de marca',
      summary: 'El titular, el eslogan y los cuatro temas de los que habla Azion.',
      lead: 'El titular, el eslogan y los cuatro temas de los que habla Azion.'
    },
    contentStyle: {
      title: 'Estilo de redacción',
      summary: 'Ortografía, puntuación, números y mayúsculas fuera de la interfaz del producto.',
      lead: 'Ortografía, puntuación, números y mayúsculas en todo lo que Azion escribe fuera de la interfaz del producto.'
    },
    productUiDemos: {
      title: 'Demos',
      summary: 'Flujos completos de la Console con datos de ejemplo.',
      lead: 'Enlaces a la app de demos: flujos completos de la Console, del onboarding, los recursos y la configuración al soporte y al asistente, con datos de ejemplo.'
    },
    productUiReleases: {
      title: 'Versiones',
      summary: 'Qué cambió en cada versión.',
      lead: 'Qué cambió en cada versión de Azion UI y la guía de migración a la 6.0.'
    },
    websitePageFiles: {
      title: 'Escribir un archivo de página',
      summary: 'Cómo un editor escribe una página como datos.',
      lead: 'Para editores: cómo se escribe una página como datos, con la lista de secciones y los campos de cada una, y un ejemplo completo.'
    },
    templatesSlides: {
      title: 'Presentaciones',
      summary: 'La plantilla de presentación de Azion.',
      lead: 'La plantilla de presentación, con diapositivas de portada, sección, contenido, gráfico y cierre, en PowerPoint y Google Slides, con una vista previa de cada diapositiva.'
    },
    templatesDocuments: {
      title: 'Documentos',
      summary: 'Membrete, propuestas y documentos administrativos.',
      lead: 'Membrete, propuesta y documentos administrativos, donde va la firma extendida con technologies, en Word y Google Docs.'
    },
    templatesSpreadsheets: {
      title: 'Hojas de cálculo',
      summary: 'Hojas de cálculo con la marca Azion.',
      lead: 'Plantillas de hoja de cálculo con la marca Azion, en Excel y Google Sheets.'
    },
    templatesSocial: {
      title: 'Redes sociales y eventos',
      summary: 'Publicaciones, banners, credenciales y la firma de correo.',
      lead: 'Tamaños de publicaciones y banners para redes sociales, credenciales de eventos y la firma de correo.'
    },
    templatesFonts: {
      title: 'Fuentes de la marca',
      summary: 'Los archivos de las fuentes de la marca.',
      lead: 'Los archivos de las fuentes de la marca, guardados aquí si su licencia no permite la descarga pública.'
    }
  },
  logo: 'Logo',
  illustration: 'Ilustración e imágenes',
  productNames: 'Nombres de productos y soluciones',
  productNamesLead:
    'Cada nombre oficial de producto y solución de Azion, escrito como corresponde.',
  products: 'Productos',
  solutions: 'Soluciones',
  shortName: 'Nombre corto',
  getStarted: 'Primeros pasos',
  overview: 'Resumen',
  backTo: 'Volver a {label}',
  pageSections: 'Secciones de página',
  pageSectionsLead:
    'Bandas listas para páginas de azion.com, cada una con el id que la página escribe en sus secciones.',
  pageElements: 'Elementos de página',
  pageElementsLead:
    'Piezas que compones a mano en una página: heroes, citas, cifras, medios y escenas.',
  pageFrame: 'Marco de la página',
  pageFrameLead:
    'La columna, el módulo, el espaciador y el split stack que enmarcan una página. También están en Layout.',
  docsPieces: 'Piezas del sitio de documentación',
  docsPiecesLead:
    'Las piezas que arman páginas de documentación: estructura de página, avisos, pasos, tarjetas y el índice.'
}
