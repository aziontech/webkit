import type { Messages } from '../i18n/types'

export const es: Messages = {
  toolApproval: {
    approve: 'Aprobar',
    deny: 'Denegar',
    approved: 'Aprobado',
    denied: 'Denegado',
    expired: 'Solicitud vencida',
    pending: 'Pendiente de aprobación',
    details: 'Detalles',
    confirmLabel: 'Escribe {phrase} para confirmar',
    arguments: 'Argumentos',
    invalidArguments: 'Estos argumentos no son válidos. Corrígelos para aprobar.',
    phraseMismatch: 'El texto no coincide con {phrase}. Escríbelo exactamente para confirmar.'
  },
  agentQuestion: {
    untitled: 'El agente necesita una respuesta para continuar.',
    pickAnswer: 'Selecciona una respuesta.',
    enterAnswer: 'Escribe una respuesta.',
    previous: 'Atrás',
    progress: 'Pregunta {index} de {count}',
    answers: 'Tus respuestas',
    previousAnswer: 'Respuesta anterior',
    nextAnswer: 'Siguiente respuesta',
    position: '{index} de {count}',
    reviewed: 'Pregunta {index} de {count}: {title} {outcome}',
    submit: 'Enviar',
    yes: 'Sí',
    no: 'No',
    skip: 'Omitir',
    answered: 'Respondida: {answer}',
    answeredWithoutValue: 'Respondida',
    skipped: 'Omitida',
    canceled: 'Pregunta cancelada',
    error: 'No se pudo enviar la respuesta. Inténtalo de nuevo.'
  },
  responseLoading: {
    generating: 'Generando una respuesta'
  },
  artifactCanvas: {
    close: 'Cerrar {title}',
    copy: 'Copiar {title}',
    download: 'Descargar {title}',
    versions: 'Versiones del artefacto',
    content: 'Contenido de {title}',
    streaming: 'Generando una nueva versión'
  },
  artifactPreview: {
    open: 'Abrir',
    openLabel: 'Abrir {title}',
    download: 'Descargar {title}',
    copy: 'Copiar {title}'
  },
  mcpAppFrame: {
    loading: 'Cargando {title}',
    loadingLabel: 'Cargando app',
    errorTitle: 'No se puede mostrar {title}',
    errorDescription: 'La app se bloqueó o no se pudo cargar aquí.'
  },
  generativeView: {
    label: 'Vista generada',
    invalidTitle: 'No se puede mostrar {component}',
    invalidIssue: 'Revisa {path}.',
    unknownTitle: '{component} no está disponible aquí',
    unknownIssue: 'Esta vista solo puede mostrar componentes de su catálogo.',
    loadErrorTitle: 'No se pudo cargar {component}',
    loadErrorIssue: 'Inténtalo de nuevo más tarde.',
    renderErrorIssue: 'No se pudieron dibujar sus datos.',
    tooLargeTitle: 'Esta vista es demasiado grande para mostrarla',
    catalogErrorTitle: 'No se pudo cargar esta vista',
    catalogErrorIssue: 'Inténtalo de nuevo más tarde.',
    remoteTitle: '{component} se carga desde {hosts}',
    remoteIssue: 'Cargarlo envía una solicitud allí. Cárgalo solo si confías en el origen.',
    remoteLoad: 'Cargar contenido',
    remoteThisSite: 'este sitio'
  },
  chatMessage: {
    user: 'Tú',
    assistant: 'Asistente de IA',
    system: 'Sistema',
    labelWithTime: '{author} a las {time}',
    actions: 'Acciones del mensaje',
    error: 'No se pudo generar la respuesta.',
    retry: 'Intentar de nuevo',
    goodResponse: 'Buena respuesta',
    badResponse: 'Mala respuesta',
    feedback: 'Valoración',
    feedbackSubmitting: 'Enviando valoración',
    feedbackThanks: 'Gracias por tu valoración',
    readAloud: 'Leer en voz alta',
    stopReading: 'Detener la lectura',
    share: 'Compartir',
    more: 'Más acciones',
    branch: 'Ramificar en un chat nuevo',
    edit: 'Editar mensaje',
    editField: 'Edita tu mensaje',
    cancel: 'Cancelar'
  },
  citation: {
    label: 'Fuente {index}: {title}',
    labelUntitled: 'Fuente {index}',
    labelWithSite: 'Fuente {index}, {site}: {title}',
    labelMany: '{site} +{more}, fuentes {indexes}'
  },
  conversation: {
    label: 'Conversación',
    scrollToLatest: 'Ir al último mensaje',
    announcement: '{author}: {text}',
    loadMore: 'Cargar mensajes anteriores',
    loadingMore: 'Cargando mensajes anteriores',
    moreLoaded: 'Mensajes anteriores cargados'
  },
  promptInput: {
    label: 'Prompt',
    placeholder: 'Haz una pregunta',
    submit: 'Enviar',
    stop: 'Detener la generación',
    count: '{count}/{max}',
    overLimit: '{count} caracteres por encima del límite',
    menuResults: {
      one: '{count} sugerencia',
      other: '{count} sugerencias'
    },
    noMatch: 'Sin resultados',
    menuReferences: 'Referencias',
    voice: 'Iniciar conversación por voz',
    voiceEnd: 'Finalizar conversación por voz',
    attach: 'Adjuntar archivos',
    drop: 'Suelta los archivos para adjuntarlos',
    rejectedAccept: {
      one: '{count} archivo no añadido: tipo no aceptado',
      other: '{count} archivos no añadidos: tipo no aceptado'
    },
    rejectedSize: {
      one: '{count} archivo no añadido: mayor que {size}',
      other: '{count} archivos no añadidos: mayores que {size}'
    },
    rejectedCount: {
      one: '{count} archivo no añadido: hasta {max} archivos',
      other: '{count} archivos no añadidos: hasta {max} archivos'
    },
    dictate: 'Dictar',
    dictateStop: 'Detener el dictado',
    listening: 'Escuchando',
    dictationEnded: 'Dictado detenido',
    dictationBlocked: 'El acceso al micrófono está bloqueado',
    dictationFailed: 'El dictado se detuvo. Inténtalo de nuevo',
    model: 'Modelo',
    mode: 'Modo',
    searchModels: 'Buscar modelos',
    providers: 'Proveedores',
    noFavorites: 'Aún no hay favoritos. Marca un modelo con la estrella para tenerlo aquí.',
    favorites: 'Favoritos',
    addFavorite: 'Añadir a favoritos',
    removeFavorite: 'Quitar de favoritos',
    favoriteAdded: '{model} añadido a favoritos',
    favoriteRemoved: '{model} quitado de favoritos',
    addFavoriteFor: 'Añadir a favoritos: {model}',
    removeFavoriteFor: 'Quitar de favoritos: {model}',
    modelTrigger: 'Modelo: {model}',
    modelTriggerMode: 'Modelo: {model}, {mode}',
    accessTrigger: '{title}: {mode}',
    access: 'Permisos',
    context: 'Elegir contexto',
    contextRemove: 'Quitar contexto',
    tools: 'Herramientas',
    toolsEnabled: 'Herramientas activadas',
    addMenu: 'Añadir',
    camera: 'Cámara',
    photos: 'Fotos',
    files: 'Archivos'
  },
  agentActivity: {
    label: 'Actividad del agente',
    steps: {
      one: '{count} paso',
      other: '{count} pasos'
    },
    finished: {
      one: '{count} paso completado',
      other: '{count} pasos completados'
    },
    stopped: {
      one: 'Detenido tras {count} paso',
      other: 'Detenido tras {count} pasos'
    },
    failed: 'Falló: {title}',
    pending: 'Pendiente',
    running: 'En curso',
    success: 'Hecho',
    error: 'Falló',
    canceled: 'Cancelado',
    skipped: 'Omitido'
  },
  reasoning: {
    thinking: 'Pensando',
    thoughtBriefly: 'Pensó durante unos segundos',
    skip: 'Omitir razonamiento',
    thought: {
      one: 'Pensó durante {count} segundo',
      other: 'Pensó durante {count} segundos'
    }
  },
  sources: {
    label: 'Fuentes',
    extra: '+{count}',
    cited: 'Citas',
    more: 'Más',
    count: {
      one: '{count} fuente',
      other: '{count} fuentes'
    }
  },
  promptQueue: {
    label: 'Mensajes en cola',
    title: {
      one: '{count} mensaje en cola',
      other: '{count} mensajes en cola'
    },
    empty: 'No hay mensajes en cola',
    remove: 'Quitar de la cola',
    showMore: 'Mostrar más',
    showLess: 'Mostrar menos',
    attachments: {
      one: '{count} adjunto',
      other: '{count} adjuntos'
    }
  },
  suggestionGroup: {
    label: 'Prompts sugeridos'
  },
  toolCall: {
    pending: 'En espera',
    streaming: 'Preparando',
    running: 'En ejecución',
    success: 'Completado',
    error: 'Falló',
    canceled: 'Cancelado',
    denied: 'Denegado',
    input: 'Entrada',
    output: 'Salida'
  },
  subagentCard: {
    pending: 'En espera',
    running: 'En ejecución',
    success: 'Completado',
    error: 'Falló',
    canceled: 'Detenido',
    stop: 'Detener',
    stopAgent: 'Detener {name}',
    input: 'Tarea',
    activity: 'Actividad'
  },
  alert: {
    close: 'Cerrar mensaje'
  },
  appLayout: {
    navigation: 'Navegación',
    tools: 'Ayuda',
    closeTools: 'Cerrar ayuda',
    splitPanel: 'Detalles',
    closeSplitPanel: 'Cerrar panel',
    resizeSplitPanel: 'Redimensionar panel',
    showAtSide: 'Mostrar junto al contenido',
    showAtBottom: 'Mostrar debajo del contenido'
  },
  articleBodySection: {
    linkCopied: 'Enlace copiado',
    copiedFeed: 'Enlace del feed copiado',
    copiedPage: 'Página copiada como markdown',
    copyFailed: 'No se pudo copiar',
    copyFailedHint: 'Tu navegador bloqueó el acceso al portapapeles.',
    assistantPrompt: 'Lee {url} para que pueda hacerte preguntas sobre él.'
  },
  articleIndexSection: {
    search: 'Buscar',
    searchFacet: 'Buscar {facet}',
    noMatch: 'No se encontraron resultados.',
    results: {
      zero: 'Ningún resultado',
      one: '{count} resultado',
      other: '{count} resultados'
    }
  },
  attributeEditor: {
    add: 'Agregar elemento',
    remove: 'Quitar elemento',
    rowAction: '{label} {index}',
    addGroup: 'Agregar grupo O',
    addAndGroup: 'Agregar grupo Y',
    addAnd: 'Y',
    addOr: 'O',
    addJoined: '{label} unida con {word}',
    emptyTitle: 'Todavía no hay elementos.',
    remaining: {
      one: 'Puedes agregar {count} más.',
      other: 'Puedes agregar {count} más.'
    },
    limitReached: 'Alcanzaste el límite de {limit}.',
    added: 'Elemento {index} agregado.',
    removed: 'Elemento {index} quitado.',
    group: 'Grupo {index}',
    and: 'y',
    or: 'o',
    if: 'si',
    changeCombinator: '{word}, cambiar combinador',
    joinChanged: 'Elemento {index} ahora unido con {word}.',
    reorder: 'Reordenar elemento {index}',
    reorderHint: 'Arrastra o presiona Flecha arriba o Flecha abajo para mover.',
    moveUp: 'Mover elemento {index} hacia arriba',
    moveDown: 'Mover elemento {index} hacia abajo',
    moved: 'Elemento {from} movido a la posición {to}.',
    reorderGroup: 'Reordenar grupo {index}',
    moveGroupUp: 'Mover grupo {index} hacia arriba',
    moveGroupDown: 'Mover grupo {index} hacia abajo',
    groupMoved: 'Grupo {from} movido a la posición {to}.'
  },
  avatar: {
    fallbackLabel: 'Avatar del usuario',
    imageAlt: 'Avatar',
    presenceOnline: 'en línea',
    presenceAway: 'ausente',
    presenceBusy: 'ocupado',
    presenceOffline: 'desconectado',
    withPresence: '{name}, {presence}'
  },
  avatarGroup: {
    people: {
      one: '{count} persona',
      other: '{count} personas'
    },
    more: {
      one: '{count} persona más',
      other: '{count} personas más'
    }
  },
  barList: {
    emptyTitle: 'No hay datos disponibles',
    errorTitle: 'No se pudieron cargar los datos'
  },
  dashboardGrid: {
    label: 'Panel',
    item: 'Elemento {position}',
    moved: '{label} movido a la posición {position} de {total}.',
    resized: '{label} redimensionado a {span} de {columns} columnas.',
    resizedWithHeight:
      '{label} redimensionado a {span} de {columns} columnas, {height} píxeles de alto.'
  },
  breadcrumb: {
    label: 'Ruta de navegación',
    showHidden: 'Mostrar páginas intermedias'
  },
  browserFrame: {
    preview: 'Vista previa',
    copyAddress: 'Copiar dirección',
    resizeWidth: 'Cambiar el ancho de la vista previa',
    resizeHeight: 'Cambiar el alto de la vista previa',
    widthValue: '{value} píxeles de ancho',
    heightValue: '{value} píxeles de alto'
  },
  buttonGroup: {
    moreActions: 'Más acciones'
  },
  integrationCard: {
    byVendor: 'por {vendor}',
    installed: 'Instalado'
  },
  cardList: {
    label: 'Elementos',
    selectAll: 'Seleccionar todo en esta página',
    emptyTitle: 'Aún no hay elementos',
    emptyDescription: 'Los elementos que crees aparecen aquí.',
    errorTitle: 'No se pudieron cargar los elementos'
  },
  carousel: {
    next: 'Diapositiva siguiente',
    previous: 'Diapositiva anterior',
    roleDescription: 'carrusel',
    slideLabel: '{index} de {count}',
    slideRoleDescription: 'diapositiva'
  },
  chart: {
    emptyTitle: 'No hay datos disponibles',
    loadError: 'No se pudo cargar',
    retry: 'Intentar de nuevo',
    noData: 'sin datos',
    category: 'Categoría',
    time: 'Tiempo',
    roleDescription: 'gráfico',
    summary: '{seriesCount} en {pointCount}{range}.',
    seriesCount: { one: '{count} serie', other: '{count} series' },
    pointCount: { one: '{count} punto', other: '{count} puntos' },
    summaryRange: ', de {from} a {to}',
    otherSeries: 'Otros',
    rangeDraft: 'Seleccionando de {from} a {to}',
    rangeSelected: 'Seleccionado de {from} a {to}',
    total: 'Total',
    reference: 'Referencia',
    referenceLine: '{label} en {value}.',
    referenceBand: '{label} de {from} a {to}.',
    referenceCategory: '{label} en {at}.'
  },
  chartCard: {
    resize: 'Redimensionar tarjeta',
    move: 'Mover tarjeta',
    moveVerb: 'Mover',
    moveHint: 'Arrastra, haz clic para ver el menú o usa las flechas para mover la tarjeta.',
    moved: 'Movida a la posición {position} de {total}',
    columns: '{span} de {max} columnas',
    columnsAndHeight: '{columns}, {height} píxeles de alto'
  },
  chip: {
    remove: 'Quitar',
    removeNamed: 'Quitar {label}'
  },
  codeBlock: {
    copy: 'Copiar código',
    output: 'Salida',
    added: 'Añadida',
    removed: 'Eliminada',
    original: 'Original',
    modified: 'Modificado',
    plainText: 'Texto'
  },
  codeEditor: {
    label: 'Editor de código',
    original: 'Original',
    modified: 'Modificado',
    sideLabel: '{name}, {side}',
    problems: 'Problemas',
    problemCount: {
      zero: 'Ningún problema',
      one: '{count} problema',
      other: '{count} problemas'
    },
    line: 'Línea {line}',
    error: 'Error',
    warning: 'Advertencia',
    info: 'Información',
    loading: 'Cargando el editor completo…',
    loadFailed: 'El editor completo no se pudo cargar. Puedes seguir editando aquí.',
    tabHint: 'Pulsa Escape y luego Tab para salir del editor.'
  },
  collection: {
    filterRemoved: {
      one: 'Filtro eliminado: esta lista no se puede filtrar por {properties}.',
      other: 'Filtros eliminados: esta lista no se puede filtrar por {properties}.'
    }
  },
  collectionControls: {
    download: 'Descargar CSV',
    downloadPage: 'Descargar esta página como CSV',
    downloadUnavailable: 'Esta lista no se puede descargar.',
    downloadEmpty: 'Nada que descargar.',
    downloadDisabled: 'Disponible cuando la lista cargue.',
    filterUnavailable: 'No se puede filtrar por {properties} en esta lista.',
    columns: 'Columnas',
    toggleColumns: 'Mostrar columnas',
    alwaysShown: 'Siempre visible',
    viewSettings: 'Ajustes de vista',
    view: 'Vista',
    viewList: 'Lista',
    viewCards: 'Tarjetas',
    appearance: 'Apariencia',
    density: 'Densidad',
    densityComfortable: 'Cómoda',
    densityCompact: 'Compacta',
    columnLines: 'Líneas entre columnas',
    rowStripes: 'Filas alternas',
    wrapLines: 'Ajustar líneas',
    resizableColumns: 'Columnas redimensionables',
    movableColumns: 'Columnas movibles',
    resetColumns: 'Restablecer columnas'
  },
  collectionPreferences: {
    trigger: 'Preferencias',
    title: 'Preferencias',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    pageSize: 'Elementos por página',
    pageSizeOption: {
      one: '{count} elemento',
      other: '{count} elementos'
    },
    columns: 'Columnas',
    columnsDescription: 'Elige qué columnas se muestran y en qué orden.',
    alwaysShown: 'Siempre visible',
    moveUp: 'Mover {column} hacia arriba',
    moveDown: 'Mover {column} hacia abajo',
    display: 'Visualización',
    wrapLines: 'Ajustar líneas',
    wrapLinesDescription: 'Mostrar el texto completo de cada celda.',
    striped: 'Filas alternas',
    stripedDescription: 'Sombrear una de cada dos filas.',
    density: 'Densidad',
    comfortable: 'Cómoda',
    compact: 'Compacta'
  },
  combobox: {
    noMatch: 'Sin resultados',
    loading: 'Cargando opciones',
    useValue: 'Usar "{value}"',
    clear: 'Borrar',
    suggestions: 'Sugerencias'
  },
  command: {
    back: 'Volver de {page}',
    clearSearch: 'Borrar búsqueda',
    noMatch: 'No se encontraron resultados',
    noMatchDescription: 'Prueba otra palabra o revisa la ortografía.',
    placeholder: 'Buscar en todo',
    title: 'Menú de comandos'
  },
  planComparisonSection: {
    about: 'Acerca de {label}',
    search: 'Buscar',
    searchPicker: 'Buscar {picker}',
    noMatch: 'No se encontraron resultados.',
    included: 'Incluido',
    excluded: 'No incluido'
  },
  competitorComparisonSection: {
    about: 'Acerca de {capability}'
  },
  confirmDialog: {
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    typeToConfirm: 'Escribe {phrase} para confirmar.',
    phraseMismatch: 'El texto no coincide con {phrase}. Escríbelo exactamente para confirmar.'
  },
  consoleLayout: {
    navigation: 'Navegación principal',
    home: 'Inicio de Azion',
    openNavigation: 'Abrir navegación',
    accountMenu: 'Menú de la cuenta',
    activityBar: 'Secciones',
    searchPlaceholder: 'Buscar páginas y comandos',
    noMatch: 'Ninguna página o comando coincide con la búsqueda.',
    pages: 'Páginas',
    searchShortcut: 'Buscar páginas y comandos',
    info: 'Información'
  },
  copyButton: {
    fallbackTitle: 'Copia manualmente',
    fallbackField: 'Valor para copiar',
    fallbackHint: 'Pulsa {keys} para copiar.',
    fallbackHintTouch: 'Mantén pulsado el texto y elige Copiar.'
  },
  copyText: {
    copy: 'Copiar {value}'
  },
  responseBranches: {
    label: 'Versiones de la respuesta',
    previous: 'Versión anterior',
    next: 'Versión siguiente',
    position: '{current}/{total}',
    positionLabel: 'Versión {current} de {total}'
  },
  feedbackReasonDialog: {
    title: '¿Qué salió mal?',
    description: 'Tu respuesta ayuda a mejorar las próximas respuestas.',
    reason: 'Motivo',
    details: 'Detalles (opcional)',
    detailsPlaceholder: '¿Qué esperabas?',
    required: 'Elige un motivo.',
    cancel: 'Cancelar',
    send: 'Enviar comentarios',
    inaccurate: 'Incorrecta o inventada',
    notHelpful: 'No fue útil',
    ignoredRequest: 'No siguió mi solicitud',
    unsafe: 'Insegura o dañina',
    other: 'Otro'
  },
  conversationHistory: {
    label: 'Historial de conversaciones',
    today: 'Hoy',
    yesterday: 'Ayer',
    previous7: 'Últimos 7 días',
    previous30: 'Últimos 30 días',
    older: 'Más antiguas',
    emptyTitle: 'Aún no hay conversaciones',
    errorTitle: 'No se pudieron cargar las conversaciones',
    emptyDescription:
      'Tus conversaciones con el asistente aparecen aquí después de que le preguntes algo.',
    delete: 'Eliminar {title}',
    newChat: 'Nuevo chat',
    search: 'Buscar conversaciones',
    noMatch: 'Ninguna conversación coincide con «{query}».',
    projects: 'Proyectos',
    recents: 'Recientes',
    newProject: 'Nuevo proyecto',
    organizeProjects: 'Organizar proyectos',
    sortBy: 'Ordenar por',
    sortRecent: 'Actividad reciente',
    sortName: 'Nombre',
    projectEmptyTitle: 'Aún no hay chats en este proyecto.',
    pinned: 'Fijados',
    working: 'En curso',
    settled: 'Finalizados',
    failed: 'Falló',
    locked: 'Bloqueado',
    justNow: 'ahora',
    searchChats: 'Buscar chats',
    pin: 'Fijar',
    unpin: 'Dejar de fijar',
    pinTitle: 'Fijar {title}',
    unpinTitle: 'Dejar de fijar {title}',
    moreActions: 'Más acciones para {title}',
    rename: 'Cambiar nombre',
    renameTitle: 'Cambiar el nombre de {title}',
    share: 'Compartir',
    lock: 'Bloquear',
    unlock: 'Desbloquear',
    moveToProject: 'Mover a un proyecto',
    archive: 'Archivar',
    unarchive: 'Desarchivar',
    remove: 'Eliminar',
    pinProject: 'Fijar proyecto',
    unpinProject: 'Dejar de fijar proyecto',
    projectSettings: 'Configuración del proyecto',
    removeProject: 'Eliminar proyecto',
    newChatIn: 'Nuevo chat en {title}',
    more: 'Más acciones',
    branch: 'Rama',
    pullRequestCount: {
      one: '{count} pull request',
      other: '{count} pull requests'
    },
    pullRequestCountOf: {
      one: '{count} pull request en {title}',
      other: '{count} pull requests en {title}'
    },
    pullRequestsOf: 'Pull requests de {title}',
    pullRequestOpen: 'Abierto',
    pullRequestMerged: 'Fusionado',
    pullRequestClosed: 'Cerrado',
    diffStat: '{additions} líneas añadidas, {deletions} líneas eliminadas'
  },
  qrCode: {
    label: 'Código QR'
  },
  datePicker: {
    placeholder: 'Selecciona una fecha',
    clear: 'Borrar selección',
    open: 'Abrir calendario',
    chooseDate: 'Elegir fecha',
    apply: 'Aplicar',
    cancel: 'Cancelar',
    previousMonth: 'Mes anterior',
    nextMonth: 'Mes siguiente',
    month: 'Mes',
    year: 'Año',
    start: 'Inicio',
    end: 'Fin',
    date: 'Fecha',
    time: 'Hora',
    startTime: 'Hora de inicio',
    endTime: 'Hora de fin',
    timezone: 'Zona horaria',
    localTimezone: 'Local',
    example: 'p. ej.: {value}',
    timePlaceholder: 'hh:mm'
  },
  dateRangePicker: {
    label: 'Intervalo de tiempo',
    placeholder: 'Selecciona un intervalo de tiempo',
    dialog: 'Elige un intervalo de tiempo',
    rangeType: 'Tipo de intervalo',
    relative: 'Relativo',
    absolute: 'Absoluto',
    quickRanges: 'Intervalos rápidos',
    custom: 'Intervalo personalizado',
    showQuickRanges: 'Volver a los intervalos rápidos',
    amount: 'Duración',
    unit: 'Unidad',
    second: {
      one: 'Último segundo',
      other: 'Últimos {count} segundos'
    },
    minute: {
      one: 'Último minuto',
      other: 'Últimos {count} minutos'
    },
    hour: {
      one: 'Última hora',
      other: 'Últimas {count} horas'
    },
    day: {
      one: 'Último día',
      other: 'Últimos {count} días'
    },
    week: {
      one: 'Última semana',
      other: 'Últimas {count} semanas'
    },
    month: {
      one: 'Último mes',
      other: 'Últimos {count} meses'
    },
    year: {
      one: 'Último año',
      other: 'Últimos {count} años'
    },
    unitSecond: 'Segundos',
    unitMinute: 'Minutos',
    unitHour: 'Horas',
    unitDay: 'Días',
    unitWeek: 'Semanas',
    unitMonth: 'Meses',
    unitYear: 'Años',
    today: 'Hoy',
    thisWeek: 'Esta semana',
    thisMonth: 'Este mes',
    thisYear: 'Este año',
    now: 'ahora',
    untilNow: 'Terminar ahora',
    enterDates: 'Escribir fechas',
    showCalendar: 'Mostrar calendario',
    refreshEvery: 'Actualizar cada',
    refreshOff: 'Desactivado',
    refreshSecond: {
      one: 'se actualiza cada segundo',
      other: 'se actualiza cada {count} segundos'
    },
    refreshMinute: {
      one: 'se actualiza cada minuto',
      other: 'se actualiza cada {count} minutos'
    },
    refreshHour: {
      one: 'se actualiza cada hora',
      other: 'se actualiza cada {count} horas'
    },
    apply: 'Aplicar',
    cancel: 'Cancelar',
    previous: 'Intervalo anterior',
    next: 'Intervalo siguiente',
    incomplete: 'Elige un inicio y un fin.',
    order: 'El fin debe ser posterior al inicio.',
    outOfBounds: 'Elige un intervalo dentro de las fechas permitidas.',
    tooLong: 'Elige un intervalo de {duration} como máximo.',
    invalidAmount: 'Introduce un número entero mayor que 0.',
    timeZoneSearch: 'Buscar zona horaria',
    timeZoneNoMatch: 'No se encontró ninguna zona horaria.'
  },
  dialog: {
    close: 'Cerrar'
  },
  docCallout: {
    note: 'Nota',
    info: 'Información',
    tip: 'Consejo',
    check: 'Verificación',
    warning: 'Advertencia',
    danger: 'Peligro'
  },
  docFrame: {
    zoom: 'Ver imagen en pantalla completa',
    zoomNamed: 'Ver en pantalla completa: {alt}',
    pauseNamed: 'Pausar animación: {alt}',
    playNamed: 'Reproducir animación: {alt}',
    fullScreen: 'Pantalla completa',
    zoomedImage: 'Imagen en pantalla completa',
    closeFullScreen: 'Cerrar pantalla completa',
    close: 'Cerrar'
  },
  docLayout: {
    navigation: 'Documentación',
    sections: 'Secciones de la documentación',
    home: 'Inicio de Azion Docs',
    badge: 'Docs',
    openNavigation: 'Abrir navegación de la documentación',
    search: 'Buscar en la documentación',
    noMatch: 'Ninguna página coincide con la búsqueda.',
    pages: 'Páginas',
    root: 'Docs',
    collapseNavigation: 'Contraer navegación',
    expandNavigation: 'Expandir navegación',
    resizeNavigation: 'Cambiar el tamaño de la navegación'
  },
  dockedPanel: {
    close: 'Cerrar {title}',
    pin: 'Fijar {title}',
    unpin: 'Dejar de fijar {title}',
    moveToBottom: 'Mover {title} abajo',
    moveToSide: 'Mover {title} al lado',
    fullScreen: 'Mostrar {title} en pantalla completa',
    exitFullScreen: 'Salir de pantalla completa',
    resize: 'Redimensionar {title}'
  },
  docTableOfContents: {
    title: 'En esta página'
  },
  docPageHeader: {
    lastUpdated: 'Actualizado el'
  },
  docPager: {
    label: 'Páginas anterior y siguiente',
    previous: 'Anterior: {title}',
    next: 'Siguiente: {title}',
    noPrevious: 'No hay página anterior',
    noNext: 'No hay página siguiente',
    previousPage: 'Página anterior',
    nextPage: 'Página siguiente'
  },
  docPreviousNext: {
    label: 'Navegación entre páginas',
    previous: 'Anterior',
    next: 'Siguiente'
  },
  docPrompt: {
    showLess: 'Mostrar menos',
    showMore: 'Mostrar más',
    copy: 'Copiar prompt',
    copied: 'Prompt copiado'
  },
  docProse: {
    copyManually: 'Pulsa {shortcut} para copiar'
  },
  donutChart: {
    total: 'Total',
    emptyTitle: 'No hay datos disponibles',
    summary: {
      one: '{count} porción, {total} en total.',
      other: '{count} porciones, {total} en total.'
    },
    name: 'Nombre',
    value: 'Valor',
    share: 'Proporción',
    sliceCaption: '{name}, {share}',
    sliceReading: '{name}: {value}, {share}',
    roleDescription: 'gráfico',
    otherSeries: 'Otros'
  },
  gaugeChart: {
    emptyTitle: 'No hay datos disponibles',
    valueWithStatus: '{value}, {status}',
    labelWithStatus: '{label}, {status}',
    range: 'Rango de {min} a {max}'
  },
  meter: {
    label: 'Medidor',
    valueOf: '{value} de {max}',
    valueWithStatus: '{value}, {status}'
  },
  mapChart: {
    emptyTitle: 'No hay datos disponibles',
    roleDescription: 'mapa',
    name: 'Nombre',
    value: 'Valor',
    reading: '{name}: {value}',
    summary: {
      one: '{count} lugar en el mapa, {total} en total.',
      other: '{count} lugares en el mapa, {total} en total.'
    },
    legend: 'De {min} a {max}'
  },
  drawer: {
    close: 'Cerrar'
  },
  errorBoundary: {
    title: 'No se pudo cargar esta sección',
    description:
      'Algo salió mal al mostrar esta parte de la página. El resto de la página sigue funcionando.',
    retry: 'Intentar de nuevo'
  },
  field: {
    required: 'Obligatorio'
  },
  fileDropzone: {
    title: 'Suelta archivos para subirlos',
    touchTitle: 'Elige archivos para subirlos'
  },
  audioPlayer: {
    label: 'Reproductor de audio',
    play: 'Reproducir',
    pause: 'Pausar',
    seek: 'Buscar posición',
    position: '{current} de {total}',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    volume: 'Volumen',
    rate: '{rate}×',
    speed: 'Velocidad de reproducción {rate}',
    download: 'Descargar audio',
    downloadTitle: 'Descargar {title}',
    loading: 'Cargando audio',
    error: 'No se pudo reproducir el audio.',
    transcript: 'Transcripción',
    retry: 'Intentar de nuevo'
  },
  fileSize: {
    unknown: 'Tamaño desconocido'
  },
  filePreview: {
    download: 'Descargar',
    loading: 'Cargando vista previa',
    contents: 'Contenido de {name}',
    noPreview: 'No hay vista previa para este tipo de archivo',
    noPreviewDetail: 'Descarga el archivo para abrirlo.',
    error: 'No se pudo cargar la vista previa',
    empty: 'Este archivo está vacío.',
    document: 'Vista previa de {name}',
    truncated:
      'Mostrando los primeros {shown} caracteres. Descarga el archivo para verlo completo.',
    remote: 'Este archivo se carga desde {host}',
    remoteDetail: 'Cargarlo envía una solicitud a ese sitio.',
    load: 'Cargar vista previa'
  },
  imageGallery: {
    label: 'Imágenes',
    image: 'Imagen {position} de {total}',
    position: '{position} de {total}',
    previous: 'Imagen anterior',
    next: 'Imagen siguiente',
    download: 'Descargar',
    loading: 'Generando imágenes',
    ready: 'Imágenes listas',
    error: 'No se pudieron cargar las imágenes',
    broken: 'No se pudo cargar esta imagen',
    empty: 'No hay imágenes',
    retry: 'Intentar de nuevo'
  },
  fileTokenGroup: {
    label: 'Archivos',
    remove: 'Quitar {name}',
    uploading: 'Subiendo {name}',
    cancelUpload: 'Cancelar la subida de {name}',
    uploadProgress: '{percent} %',
    uploadPending: 'Subiendo…',
    modified: 'Modificado el {date}',
    showMore: {
      one: 'Mostrar {count} archivo más',
      other: 'Mostrar {count} archivos más'
    },
    showLess: 'Mostrar menos archivos'
  },
  filterMenu: {
    label: 'Filtrar',
    previous: 'Filtros anteriores',
    next: 'Filtros siguientes',
    triggerCount: { one: '{label}, {count} aplicado', other: '{label}, {count} aplicados' },
    searchFields: 'Filtrar por…',
    searchFieldsLabel: 'Buscar campos de filtro',
    searchValues: 'Filtrar {field}…',
    searchValuesLabel: 'Buscar valores de {field}',
    back: 'Volver a todos los filtros',
    backToPeriods: 'Volver a los períodos',
    noMatch: 'Sin resultados para “{query}”.',
    clear: 'Borrar {field}',
    last24Hours: 'Últimas 24 horas',
    last7Days: 'Últimos 7 días',
    last30Days: 'Últimos 30 días',
    last3Months: 'Últimos 3 meses',
    customRange: 'Rango personalizado…',
    pickRange: 'Elige un rango',
    rangeBetween: '{start} – {end}',
    rangeSince: 'Desde {date}',
    rangeUntil: 'Hasta {date}',
    more: '+{count}',
    moreValues: {
      one: '{count} valor más. Escribe para acotar la lista.',
      other: '{count} valores más. Escribe para acotar la lista.'
    },
    applied: 'Filtros aplicados'
  },
  uploadProgress: {
    label: 'Transferencias de archivos',
    uploading: {
      one: 'Subiendo {done} de {count} archivo',
      other: 'Subiendo {done} de {count} archivos'
    },
    moving: {
      one: 'Moviendo {done} de {count} archivo',
      other: 'Moviendo {done} de {count} archivos'
    },
    deleting: {
      one: 'Eliminando {done} de {count} archivo',
      other: 'Eliminando {done} de {count} archivos'
    },
    uploaded: {
      one: '{count} archivo subido',
      other: '{count} archivos subidos'
    },
    moved: {
      one: '{count} archivo movido',
      other: '{count} archivos movidos'
    },
    deleted: {
      one: '{count} archivo eliminado',
      other: '{count} archivos eliminados'
    },
    failed: {
      one: '{count} falló',
      other: '{count} fallaron'
    },
    itemFailed: 'Falló',
    queued: 'En espera',
    processing: 'Procesando',
    done: 'Listo',
    canceled: 'Cancelado',
    cancelAll: 'Cancelar todo',
    cancelItem: 'Cancelar {name}',
    retryItem: 'Reintentar {name}',
    retryFailed: 'Reintentar los fallidos',
    close: 'Cerrar',
    expand: 'Mostrar archivos',
    collapse: 'Ocultar archivos',
    itemProgress: 'Progreso de {name}',
    outcomeWithFailures: '{outcome}, {failures}'
  },
  footer: {
    label: 'Pie de página',
    home: 'Inicio de Azion'
  },
  appHeader: {
    label: 'Encabezado global',
    home: 'Inicio de Azion',
    productHome: 'Inicio de Azion {product}',
    account: 'Menú de la cuenta'
  },
  helpPanel: {
    label: 'Ayuda',
    learnMore: 'Más información'
  },
  dropdownMenu: {
    wider: 'Aumentar el ancho',
    narrower: 'Reducir el ancho',
    taller: 'Aumentar la altura',
    shorter: 'Reducir la altura',
    up: 'Mover hacia arriba',
    down: 'Mover hacia abajo',
    left: 'Mover a la izquierda',
    right: 'Mover a la derecha',
    top: 'Mover al principio',
    bottom: 'Mover al final',
    earlier: 'Mover antes',
    later: 'Mover después',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    resetZoom: 'Restablecer zoom',
    fit: 'Ajustar al espacio',
    collapse: 'Contraer',
    expand: 'Expandir',
    pixels: '{value} píxeles'
  },
  hint: {
    label: 'Más información'
  },
  pricingCard: {
    tag: 'Popular',
    perMonth: '/ mes',
    action: 'Etiqueta'
  },
  heroSection: {
    carouselLabel: 'Probada en cargas de trabajo críticas'
  },
  heroFormSection: {
    search: 'Buscar',
    noMatch: 'No se encontraron resultados.'
  },
  keyValueList: {
    notSet: 'Sin definir',
    showMore: 'Mostrar más',
    showLess: 'Mostrar menos'
  },
  kbd: {
    ctrl: 'Ctrl',
    alt: 'Alt',
    shift: 'Mayús',
    escape: 'Esc',
    enter: 'Intro',
    space: 'Espacio',
    tab: 'Tab',
    backspace: 'Retroceso',
    delete: 'Supr',
    return: '↵',
    arrowUp: '↑',
    arrowDown: '↓',
    arrowLeft: '←',
    arrowRight: '→'
  },
  languageSelect: {
    label: 'Idioma',
    search: 'Buscar idioma',
    noMatch: 'No se encontró ningún idioma.'
  },
  link: {
    label: 'Más información'
  },
  listingIndexSection: {
    filters: 'Filtros',
    filtersApplied: '{label} ({count})',
    search: 'Buscar',
    searchFacet: 'Buscar {facet}',
    noMatch: 'No se encontraron resultados.',
    results: {
      zero: 'Ningún resultado',
      one: '{count} resultado',
      other: '{count} resultados'
    }
  },
  jobPostingSection: {
    rejected: 'Este tipo de archivo no se acepta.'
  },
  logViewer: {
    searchPlaceholder: 'Buscar en los registros',
    search: 'Buscar registros',
    loading: 'Cargando…',
    lines: { one: '{count} línea', other: '{count} líneas' },
    gzip: 'gzip:',
    empty: 'Ninguna línea de registro coincide con los filtros actuales.',
    noLines: 'Todavía no hay líneas de log.',
    errorTitle: 'No se pudieron cargar los logs',
    noMatch: 'Ninguna línea coincide con “{query}”.',
    clearSearch: 'Borrar búsqueda',
    copy: 'Copiar registros',
    copied: 'Registros copiados',
    levels: 'Niveles de registro',
    levelCount: { one: '{level}, {count} línea', other: '{level}, {count} líneas' },
    stepsView: 'Vista del registro',
    stepsPhased: 'Por fases',
    stepsComplete: 'Completo',
    stepsProgress: 'Progreso de la ejecución',
    stepsWaiting: 'Esperando para comenzar…',
    stepsNeverRan: 'No se ejecutó.',
    stepDone: 'Hecho',
    stepFailed: 'Falló',
    stepSkipped: 'Omitido',
    stepRunning: 'En curso',
    stepPending: 'Sin iniciar'
  },
  logoWall: {
    link: 'Leer historia'
  },
  sidebarMenu: {
    label: 'Menú',
    back: 'Volver',
    backTo: 'Volver a {label}',
    path: 'Ruta del menú',
    open: 'Abrir submenú',
    openNamed: 'Abrir menú {label}',
    collapse: 'Contraer',
    collapseNamed: 'Contraer {label}',
    expand: 'Expandir',
    expandNamed: 'Expandir {label}',
    filterPlaceholder: 'Filtrar…',
    filterNamed: 'Filtrar {label}',
    switchLevel: 'Ir a otra sección',
    filterScope: 'Alcance de la búsqueda',
    filterScopeLevel: 'En {label} · {count}',
    filterScopeAll: 'En todo · {count}'
  },
  messageThread: {
    label: 'Conversación',
    loading: 'Cargando conversación',
    loaded: 'Conversación cargada',
    customer: 'Cliente',
    agent: 'Agente',
    via: 'por {channel}',
    email: 'Correo electrónico',
    chat: 'Chat',
    phone: 'Teléfono',
    web: 'Formulario web',
    api: 'API',
    internalNote: 'Nota interna',
    to: 'Para: {addresses}',
    cc: 'Cc: {addresses}',
    showQuoted: 'Mostrar texto citado',
    hideQuoted: 'Ocultar texto citado',
    showEarlier: {
      one: 'Mostrar {count} mensaje anterior',
      other: 'Mostrar {count} mensajes anteriores'
    },
    showEarlierAll: 'Mostrar mensajes anteriores',
    earlier: 'Mensajes anteriores'
  },
  listState: {
    loading: 'Cargando',
    loadingMore: 'Cargando más',
    errorTitle: 'No se pudo cargar la lista',
    retry: 'Intentar de nuevo',
    loadMore: 'Cargar más',
    loadMoreCount: 'Cargar {count} más',
    emptyTitle: 'Sin elementos',
    noMatch: 'Sin resultados',
    count: {
      one: '{count} resultado',
      other: '{count} resultados'
    }
  },
  multiSelect: {
    noMatch: 'Sin resultados',
    loading: 'Cargando opciones',
    add: 'Añadir "{value}"',
    more: '+{count} más'
  },
  navigationMenu: {
    label: 'Principal'
  },
  numberInput: {
    increment: 'Aumentar',
    decrement: 'Disminuir'
  },
  outcomeIcon: {
    success: 'Completado',
    danger: 'Falló',
    warning: 'Requiere atención',
    neutral: 'Sin definir'
  },
  overflowCount: {
    noun: {
      one: 'elemento',
      other: 'elementos'
    },
    summary: '{count} {noun}',
    paged: '{shown} de {count} {noun}',
    showAll: {
      one: 'Ver {count} {noun}',
      other: 'Ver lista completa: {count} {noun}'
    },
    search: 'Buscar',
    noMatch: 'Nada coincide con “{query}”',
    loadMore: 'Cargar {count} más'
  },
  pagination: {
    label: 'Paginación',
    info: {
      one: 'Mostrando {start} a {end} de {total} registro',
      other: 'Mostrando {start} a {end} de {total} registros'
    },
    previous: 'Página anterior',
    next: 'Página siguiente',
    page: 'Página {page}',
    pageSize: 'Filas por página'
  },
  passwordInput: {
    hide: 'Ocultar contraseña',
    show: 'Mostrar contraseña'
  },
  passwordRequirements: {
    title: 'Debe contener:',
    length: 'De 12 a 128 caracteres',
    uppercase: 'Letra mayúscula',
    special: 'Carácter especial',
    number: 'Número',
    lowercase: 'Letra minúscula',
    met: 'cumplido',
    unmet: 'no cumplido',
    progress: '{met} de {total} requisitos cumplidos'
  },
  phoneInput: {
    dialCode: 'Código de marcación del país',
    search: 'Buscar país',
    noMatch: 'No se encontró ningún país.',
    results: {
      one: '{count} país',
      other: '{count} países'
    }
  },
  transferList: {
    moveSelectedToTarget: 'Mover seleccionados al destino',
    moveAllToTarget: 'Mover todos al destino',
    moveSelectedToSource: 'Mover seleccionados al origen',
    moveAllToSource: 'Mover todos al origen'
  },
  popover: {
    close: 'Cerrar'
  },
  priorityTag: {
    prefix: 'Prioridad:',
    urgent: 'Urgente',
    high: 'Alta',
    medium: 'Media',
    low: 'Baja',
    none: 'Sin Prioridad'
  },
  progress: {
    label: 'Progreso'
  },
  propertyFilter: {
    label: 'Filtrar',
    previous: 'Filtros anteriores',
    next: 'Filtros siguientes',
    focusShortcut: 'Ir a la búsqueda',
    placeholder: 'Filtrar por propiedad o texto',
    suggestions: 'Sugerencias',
    useText: 'Usar: “{text}”',
    properties: 'Propiedades',
    operators: 'Operadores',
    values: 'Valores',
    tokens: 'Filtros aplicados',
    operation: 'Combinar filtros',
    matchAll: 'Todos',
    matchAny: 'Cualquiera',
    and: 'y',
    or: 'o',
    clear: 'Borrar filtros',
    removeToken: 'Quitar filtro {token}',
    matches: {
      one: '{count} resultado',
      other: '{count} resultados'
    },
    equals: 'Igual a',
    notEquals: 'Distinto de',
    contains: 'Contiene',
    notContains: 'No contiene',
    startsWith: 'Empieza por',
    notStartsWith: 'No empieza por',
    greater: 'Mayor que',
    less: 'Menor que',
    greaterOrEqual: 'Mayor o igual que',
    lessOrEqual: 'Menor o igual que',
    equality: 'Igualdad',
    comparison: 'Comparación',
    textMatch: 'Texto',
    addGroup: 'Añadir grupo',
    newGroup: 'Nuevo grupo',
    group: 'Grupo de filtros {index}',
    groupOperation: 'Combinar filtros del grupo {index}',
    loadingValues: 'Cargando valores',
    valuesError: 'No se pudieron cargar los valores',
    valueEditor: 'Valor de {property}',
    queryLabel: 'Consulta',
    queryPlaceholder: 'Escribe una consulta, por ejemplo status = Active AND requests > 10',
    queryFields: 'Campos',
    queryAll: 'Se cumplen todas las condiciones',
    queryAny: 'Se cumple cualquier condición',
    unknownField: 'No hay ningún campo llamado “{field}”.',
    unknownOperator: '“{operator}” no se aplica a {field}.',
    missingOperator: 'Añade un operador después de {field}, por ejemplo =.',
    missingValue: 'Añade un valor después de {operator}.',
    expectedConnective: 'Une las condiciones con AND u OR antes de “{word}”.',
    danglingConnective: 'Añade una condición después de {connective}.',
    unclosedQuote: 'Cierra las comillas abiertas en el carácter {position}.'
  },
  rating: {
    star: {
      one: '{count} estrella',
      other: '{count} estrellas'
    },
    value: 'Valorado con {value} de {max}',
    empty: 'Sin valoración',
    clear: 'Borrar valoración'
  },
  referenceLabels: {
    unknown: 'No encontrado: {noun} (ID {id})',
    unavailable: 'Nombre no disponible (ID {id})'
  },
  resourceActions: {
    label: 'Acciones del recurso',
    labelFor: 'Acciones de {name}',
    viewInEvents: 'Ver en Events'
  },
  resizable: {
    handle: 'Redimensionar panel',
    pixels: '{value} píxeles',
    collapsed: 'Contraído'
  },
  schemaForm: {
    required: 'Este campo es obligatorio.',
    minLength: { one: 'Usa al menos {count} carácter.', other: 'Usa al menos {count} caracteres.' },
    maxLength: {
      one: 'Usa como máximo {count} carácter.',
      other: 'Usa como máximo {count} caracteres.'
    },
    pattern: 'Este valor no sigue el formato esperado.',
    patternRule: 'Revisa el formato: {rule}',
    minimum: 'Ingresa {min} o más.',
    maximum: 'Ingresa {max} o menos.',
    greaterThan: 'Ingresa un valor mayor que {min}.',
    lessThan: 'Ingresa un valor menor que {max}.',
    number: 'Ingresa un número.',
    integer: 'Ingresa un número entero.',
    enum: 'Elige una de las opciones.',
    minItems: {
      one: 'Agrega al menos {count} elemento.',
      other: 'Agrega al menos {count} elementos.'
    },
    maxItems: {
      one: 'Agrega como máximo {count} elemento.',
      other: 'Agrega como máximo {count} elementos.'
    },
    listItem: 'Línea {line}: {message}',
    json: 'Ingresa un JSON válido.',
    selectPlaceholder: 'Selecciona una opción',
    numberPlaceholder: 'Un número',
    numberFrom: 'Desde {min}',
    listPlaceholder: 'Un valor por línea',
    email: 'Ingresa un correo electrónico válido.',
    uri: 'Ingresa una URL completa, como https://example.com.',
    date: 'Ingresa una fecha con el formato AAAA-MM-DD.',
    datePlaceholder: 'AAAA-MM-DD',
    searchPlaceholder: 'Buscar',
    optionsError: 'No se pudieron cargar las opciones.',
    writeOnlyPlaceholder: 'Déjalo vacío para conservar el valor actual',
    item: 'Elemento {index}',
    itemTitled: '{title} {index}',
    addItem: 'Añadir {item}',
    advanced: 'Configuración avanzada',
    mapKey: 'Clave',
    mapValue: 'Valor',
    duplicateKey: 'Cada clave debe ser única.',
    summaryOn: 'Activado',
    summaryOff: 'Desactivado'
  },
  subheader: {
    copyLink: 'Copiar enlace a la sección {title}',
    linkCopied: 'Enlace copiado'
  },
  settingsGroup: {
    copyLink: 'Copiar enlace a la sección',
    linkCopied: 'Enlace copiado'
  },
  severityTag: {
    critical: 'Crítica',
    high: 'Alta',
    medium: 'Media',
    low: 'Baja',
    info: 'Informativa'
  },
  sidebar: {
    label: 'Barra lateral',
    collapse: 'Contraer barra lateral',
    expand: 'Expandir barra lateral',
    resize: 'Redimensionar barra lateral',
    expandByDragging: '{label} arrastrando'
  },
  siteFooterSection: {
    label: 'Pie de página',
    home: 'Página de inicio de Azion',
    language: 'Idioma'
  },
  siteLayout: {
    searchPlaceholder: 'Buscar en el sitio',
    noMatch: 'Ninguna página coincide con la búsqueda.',
    pages: 'Páginas'
  },
  skipLink: {
    label: 'Saltar al contenido'
  },
  slider: {
    start: 'Mínimo',
    end: 'Máximo'
  },
  siteHeaderSection: {
    open: 'Abrir navegación',
    home: 'Página de inicio de Azion',
    search: 'Buscar',
    menu: 'Menú',
    navigation: 'Principal',
    menuNavigation: 'Menú principal'
  },
  splitButton: {
    moreActions: 'Más acciones',
    moreActionsFor: 'Más acciones para {label}'
  },
  statTile: {
    noValue: 'Sin valor',
    noData: 'Sin Datos',
    notEnoughData: 'Datos Insuficientes',
    loadError: 'No Se Pudo Cargar',
    loadErrorWithReason: 'No se pudo cargar. {reason}',
    better: 'mejor',
    worse: 'peor',
    unchanged: 'sin cambios',
    points: 'p. p.',
    pointsSpoken: 'puntos porcentuales'
  },
  statusIndicator: {
    label: 'Estado'
  },
  stepper: {
    label: 'Pasos',
    error: 'Requiere atención',
    loading: 'En curso',
    current: 'Paso actual',
    complete: 'Completado',
    upcoming: 'Sin iniciar'
  },
  storyIndexSection: {
    search: 'Buscar',
    searchFacet: 'Buscar {facet}',
    noMatch: 'No se encontraron resultados.',
    filters: 'Filtros',
    filtersApplied: '{label} ({count})',
    results: {
      zero: 'Ningún resultado',
      one: '{count} resultado',
      other: '{count} resultados'
    }
  },
  dataGrid: {
    selectAll: 'Seleccionar todas las filas',
    selectRow: 'Seleccionar la fila {row}',
    resize: 'Cambiar el ancho de {column}',
    invalidNumber: 'Escribe un número',
    emptyTitle: 'Todavía no hay filas',
    emptyDescription: 'Agrega una fila para empezar a editar.',
    pasted: { one: 'Se pegó {count} celda', other: 'Se pegaron {count} celdas' },
    pastedSkipped: {
      one: 'Se pegó {count} celda, {skippedCells}',
      other: 'Se pegaron {count} celdas, {skippedCells}'
    },
    skipped: { one: '{count} omitida', other: '{count} omitidas' },
    pasteReadonly: 'Solo lectura, no se pegó nada',
    true: 'Sí',
    false: 'No'
  },
  table: {
    selectAll: 'Seleccionar todas las filas',
    selectRow: 'Seleccionar la fila {row}',
    emptyTitle: 'Aún no hay datos',
    emptyDescription: 'Las filas aparecen aquí cuando haya datos para mostrar.',
    errorTitle: 'No se pudieron cargar los datos',
    retry: 'Intentar de nuevo',
    noMatch: 'Ninguna fila coincide',
    noMatchDescription:
      'Ninguna fila coincide con la búsqueda o los filtros. Bórralos para ver todas las filas.',
    clearFilters: 'Borrar filtros',
    selectedCount: { one: '{count} fila seleccionada', other: '{count} filas seleccionadas' }
  },
  tableExportButton: {
    label: 'Descargar CSV'
  },
  tableHeadCell: {
    sortBy: 'Ordenar por',
    actions: 'Acciones',
    move: 'Mover',
    moveHint:
      'Arrastra, haz clic para ver el menú, o pulsa Flecha izquierda o Flecha derecha para mover.',
    resize: 'Ancho de la columna',
    resizeHint: 'Pulsa Flecha izquierda o Flecha derecha para ir a otra columna.'
  },
  tableRefreshButton: {
    label: 'Actualizar'
  },
  tableCellActions: {
    label: 'Acciones de la fila',
    labelFor: 'Acciones de {name}'
  },
  tableCellId: {
    copy: 'Copiar ID',
    copyResource: 'Copiar ID de {resource}'
  },
  tableCellLink: {
    open: 'Abrir {label}',
    openIn: 'Abrir {label} en {destination}',
    openInNewTab: 'Abrir {label} en una pestaña nueva',
    copy: 'Copiar {label}'
  },
  tableCellTags: {
    noun: {
      one: 'etiqueta',
      other: 'etiquetas'
    }
  },
  tableCellTime: {
    justNow: 'justo ahora'
  },
  tableLiveButton: {
    label: 'En vivo'
  },
  tableSearch: {
    placeholder: 'Buscar',
    label: 'Buscar en la tabla',
    focusShortcut: 'Ir a la búsqueda'
  },
  tableSortButton: {
    ascending: 'Orden ascendente',
    descending: 'Orden descendente',
    unsorted: 'Ordenar columna',
    cleared: 'Orden eliminado'
  },
  tabs: {
    close: 'Cerrar pestaña',
    unsaved: 'Cambios sin guardar',
    previous: 'Pestañas anteriores',
    next: 'Pestañas siguientes'
  },
  tagEditor: {
    label: 'Etiquetas',
    key: 'Clave',
    value: 'Valor',
    keyPlaceholder: 'Ingresa la clave',
    valuePlaceholder: 'Ingresa el valor',
    add: 'Agregar etiqueta',
    remove: 'Quitar etiqueta',
    undo: 'Deshacer',
    undoLabel: 'Deshacer la eliminación de la etiqueta {index}',
    markedForRemoval: 'Esta etiqueta se eliminará cuando guardes.',
    markedNote: 'Se elimina al guardar',
    emptyTitle: 'No hay etiquetas asociadas al recurso.',
    remaining: {
      one: 'Puedes agregar {count} etiqueta más.',
      other: 'Puedes agregar {count} etiquetas más.'
    },
    limitReached: {
      one: 'Alcanzaste el límite de {count} etiqueta.',
      other: 'Alcanzaste el límite de {count} etiquetas.'
    },
    keyRequired: 'Ingresa una clave.',
    keyDuplicate: 'Otra etiqueta ya usa esta clave.',
    keyReserved: 'Las claves no pueden empezar con "{prefix}".',
    keyInvalid: 'Usa solo letras, números, espacios y + - = . _ : / @.',
    tooLong: {
      one: 'Usa {count} carácter o menos.',
      other: 'Usa {count} caracteres o menos.'
    }
  },
  themePicker: {
    label: 'Tema',
    light: 'Claro',
    dark: 'Oscuro',
    system: 'Sistema'
  },
  themeSwitcher: {
    label: 'Tema',
    system: 'Sistema',
    dark: 'Oscuro',
    light: 'Claro'
  },
  timeline: {
    label: 'Actividad',
    loading: 'Cargando actividad',
    emptyTitle: 'Todavía no hay actividad',
    emptyDescription: 'Los eventos aparecen aquí a medida que ocurren.',
    errorTitle: 'No se pudo cargar la actividad'
  },

  countdown: {
    label: '{label}:',
    dueIn: 'Vence en {duration}',
    due: 'Vence {relative}',
    overdue: 'Vencido hace {duration}',
    duration: '{major} {minor}',
    expiresIn: 'Caduca en {duration}',
    expires: 'Caduca {relative}',
    expired: 'Caducó {relative}',
    paused: 'En pausa'
  },
  timestamp: {
    title: 'Detalles de la marca de tiempo',
    utc: 'UTC',
    local: 'Zona horaria',
    browser: 'Tu navegador',
    relative: 'Relativo',
    raw: 'Valor sin procesar',
    copy: 'Copiar {label}',
    justNow: 'justo ahora'
  },
  toast: {
    close: 'Cerrar notificación',
    region: 'Notificaciones ({hotkey})',
    regionName: 'Notificaciones'
  },
  toggleGroup: {
    option: 'Opción {index}',
    locked: 'Bloqueada'
  },
  trace: {
    label: 'Traza',
    search: 'Buscar spans',
    noMatch: 'Ningún span coincide con “{query}”.',
    clearSearch: 'Borrar búsqueda',
    emptyTitle: 'No hay spans en esta traza',
    loading: 'Cargando spans',
    errorTitle: 'No se pudo cargar la traza',
    details: 'Detalles de {name}',
    close: 'Cerrar',
    copyName: 'Copiar nombre del span',
    service: 'Servicio',
    startedAt: 'Inicio',
    duration: 'Duración',
    share: 'Parte de la traza',
    percent: '{value} %',
    failed: 'Falló',
    running: 'En Ejecución',
    attributes: 'Atributos',
    milliseconds: '{value} ms',
    seconds: '{value} s',
    zoom: 'Zoom',
    resetZoom: 'Restablecer zoom',
    zoomStart: 'Inicio del zoom',
    zoomEnd: 'Fin del zoom',
    slowest: 'Más Lento',
    criticalPath: 'Ruta Crítica',
    view: 'Vista',
    waterfall: 'Cascada',
    timeline: 'Línea de tiempo',
    tree: 'Árbol',
    span: 'Span',
    onCriticalPath: 'En la ruta crítica',
    selfTime: 'Tiempo propio',
    events: 'Eventos',
    eventCount: {
      one: '{count} evento',
      other: '{count} eventos'
    }
  },
  flowDiagram: {
    label: 'Diagrama',
    notBound: 'Sin vincular',
    bind: 'Vincular {kind}',
    change: 'Cambiar {kind}',
    remove: 'Quitar {kind}',
    create: 'Crear {kind}',
    apply: 'Aplicar {kind}',
    cancel: 'Cancelar',
    pending: 'Pendiente',
    existing: 'Existentes',
    noOptions: 'Aún no hay opciones.',
    copy: 'Copiar {field}',
    details: 'Detalles',
    show: 'Mostrar {title}',
    hide: 'Ocultar {title}',
    resources: {
      one: '{count} recurso',
      other: '{count} recursos'
    },
    times: '×{count}',
    over: '{name} por {label}',
    danger: '{name}, en riesgo',
    warning: '{name}, con una alerta',
    viewport: 'Lienzo del diagrama',
    stepLink: '{name} (paso {step})',
    connectsTo: 'Conecta con {names}',
    layout: 'Diseño del diagrama',
    graph: 'Gráfico',
    list: 'Lista',
    move: 'Mover {name}',
    resetLayout: 'Restablecer el diseño',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    fit: 'Ajustar el diagrama',
    zoom: 'Zoom',
    resetZoom: 'Restablecer zoom, ahora {level}',
    focusSelection: 'Acercar al nodo seleccionado',
    arrange: 'Organizar',
    undo: 'Deshacer el último movimiento',
    lock: 'Fijar los nodos en su lugar',
    snap: 'Ajustar a la cuadrícula',
    menu: 'Acciones del diagrama',
    zoomTo: 'Acercar a {name}',
    putBack: 'Devolver {name} a su lugar',
    actualSize: 'Zoom al 100 %',
    emptyTitle: 'Aún no hay nada conectado',
    loading: 'Cargando el diagrama',
    errorTitle: 'No se pudo cargar el diagrama',
    retry: 'Intentar de nuevo'
  },
  tracker: {
    noData: 'Sin datos',
    summary: { one: '{count} periodo', other: '{count} periodos' },
    summaryWorst: {
      one: '{count} periodo. Peor: {label}',
      other: '{count} periodos. Peor: {label}'
    },
    roleDescription: 'historial de estado'
  },
  tree: {
    label: 'Árbol',
    emptyTitle: 'No hay elementos',
    errorTitle: 'No se pudieron cargar los elementos',
    retry: 'Intentar de nuevo',
    loadingChildren: 'Cargando',
    renameLabel: 'Cambiar el nombre de {label}'
  },
  asyncRun: {
    deploying: 'Desplegando {label}…',
    running: 'Ejecutando {label}…',
    keepsRunning: 'Sigue en ejecución si sales de esta página.',
    deployed: '{label} está en línea.',
    succeeded: '{label} terminó.',
    deployFailed: '{label} no se desplegó.',
    failed: '{label} falló.',
    edit: 'Editar',
    redeploy: 'Volver a desplegar',
    retry: 'Intentar de nuevo'
  },
  unsavedChanges: {
    title: 'Cambios sin guardar',
    description: 'Esta página tiene cambios que no guardaste. Si sales ahora, se descartarán.',
    descriptionSavable:
      'Esta página tiene cambios que aún no se guardaron. Guárdalos antes de salir o descártalos y continúa.',
    keepEditing: 'Seguir editando',
    discard: 'Descartar cambios',
    save: 'Guardar cambios'
  },
  tutorialPanel: {
    title: 'Tutoriales',
    description: 'Aprende el producto haciendo una tarea real, paso a paso.',
    listLabel: 'Tutoriales disponibles',
    emptyTitle: 'Aún no hay tutoriales',
    start: 'Iniciar tutorial',
    restart: 'Reiniciar tutorial',
    exit: 'Salir del tutorial',
    back: 'Volver a los tutoriales',
    completed: 'Completado',
    completedTitle: 'Tutorial completado',
    completedDescription: 'Terminaste {title}.',
    taskCount: { one: '{count} tarea', other: '{count} tareas' },
    stepCount: { one: '{count} paso', other: '{count} pasos' },
    taskComplete: 'Completada',
    taskCurrent: 'Tarea actual',
    taskNotStarted: 'Sin iniciar',
    stepElsewhere: 'Este paso está en otra página.',
    stepOpen: 'Llévame a este paso',
    progress: '{complete} de {total} completadas',
    hotspotLabel: 'Paso del tutorial: {title}',
    hotspotStepOf: 'Paso {current} de {total}',
    hotspotPrevious: 'Anterior',
    hotspotNext: 'Siguiente',
    hotspotFinish: 'Finalizar'
  },
  videoPlayer: {
    label: 'Video',
    play: 'Reproducir',
    pause: 'Pausar',
    seek: 'Buscar',
    seekValue: '{current} de {duration}',
    mute: 'Silenciar',
    volume: 'Volumen',
    captions: 'Subtítulos (CC)',
    enterFullscreen: 'Pantalla completa',
    exitFullscreen: 'Salir de pantalla completa',
    pending: 'Esperando para generar',
    running: 'Generando video',
    ready: 'Video listo',
    error: 'No se pudo cargar el video',
    retry: 'Intentar de nuevo'
  },
  wizard: {
    stepOf: 'Paso {step} de {total}',
    optional: 'Opcional',
    previous: 'Anterior',
    next: 'Siguiente',
    submit: 'Crear'
  },
  paymentCardForm: {
    legend: 'Datos de la tarjeta',
    number: 'Número de tarjeta',
    numberPlaceholder: '1234 1234 1234 1234',
    expiry: 'Fecha de vencimiento',
    expiryPlaceholder: 'MM / AA',
    expiryHint: 'Mes y año, como MM/AA.',
    code: 'Código de seguridad',
    codePlaceholder: '123',
    codeHint: '3 dígitos en el reverso de la tarjeta.',
    codeHintFront: '4 dígitos en el frente de la tarjeta.',
    holder: 'Nombre en la tarjeta',
    country: 'País o región',
    countryPlaceholder: 'Selecciona un país',
    countrySearch: 'Buscar país',
    noMatch: 'No se encontró ningún país.',
    required: 'Este campo es obligatorio.',
    numberInvalid: 'Introduce un número de tarjeta válido.',
    expiryInvalid: 'Introduce el mes y el año como MM/AA.',
    expiryPast: 'Esta tarjeta está vencida.',
    codeInvalid: 'Introduce el código de seguridad de {count} dígitos.',
    brandDetected: 'Tarjeta {brand}'
  },
  paymentBrand: {
    unknown: 'Tarjeta'
  },
  otpInput: {
    label: 'Código de un solo uso'
  },
  consoleShowcaseSection: {
    views: 'Vistas de la consola'
  },
  runtimeApiCloud: {
    label: 'Globales disponibles en Azion Runtime'
  },
  clientStoryColumnsSection: {
    list: 'Historias de clientes',
    story: 'Leer la historia'
  },
  copyCommandSection: {
    command: 'Comando',
    prompt: 'Prompt',
    copyCommand: 'Copiar comando',
    copyPrompt: 'Copiar prompt'
  },
  searchTrigger: {
    label: 'Buscar'
  },
  saveBar: {
    saveShortcut: 'Guardar cambios'
  },
  selectionBar: {
    selected: {
      one: '{count} seleccionado',
      other: '{count} seleccionados'
    },
    clear: 'Borrar selección',
    label: 'Acciones de la selección'
  },
  shortcutsDialog: {
    title: 'Atajos de teclado',
    show: 'Mostrar atajos de teclado',
    general: 'General',
    emptyTitle: 'No hay atajos de teclado aquí'
  },
  copyPromptButton: {
    label: 'Copiar prompt',
    copied: 'Copiado',
    worksWith: 'Funciona con {agents}',
    tooltip: 'Copia un prompt de configuración para tu herramienta de IA',
    dismiss: 'Descartar'
  },
  agentSetupCard: {
    title: 'Configura tu agente de código',
    description:
      'Conecta el agente que ya usas a los servidores MCP de Azion con un token personal y deja que cree y publique con la CLI de Azion.',
    pickAgent: 'Selecciona tu agente',
    token: 'Crea un token personal',
    tokenHint:
      'Los servidores MCP de Azion firman cada llamada con tu token personal. La consola lo muestra una sola vez: guárdalo en tu configuración de usuario, nunca en un archivo del repositorio.',
    tokenReady:
      'Tu token personal ya está en la configuración de abajo. Mantenlo fuera de cualquier archivo que subes al repositorio.',
    createToken: 'Crear un token personal',
    connect: 'Conecta Azion',
    howClaudeCode:
      'Ejecútalo una vez en una terminal. El servidor queda en tu configuración de usuario. Compruébalo con claude mcp list o /mcp en una sesión.',
    howCursor:
      'Agrega el servidor a ~/.cursor/mcp.json, que aplica a todos los proyectos. Compruébalo en el panel Output, MCP Logs.',
    howCodex:
      'Agrega el servidor a ~/.codex/config.toml y define AZION_AUTH_HEADER en el shell que abre Codex. Compruébalo con codex mcp list.',
    howGithubCopilot:
      'Agrega el servidor a ~/.copilot/mcp-config.json. Compruébalo en VS Code con MCP: List Servers en la Command Palette.',
    howGeminiCli:
      'Ejecútalo una vez en una terminal. El servidor queda en ~/.gemini/settings.json. Compruébalo con /mcp en una sesión.',
    howDevinDesktop:
      'Agrega el servidor a ~/.config/devin/mcp_config.json. Compruébalo en Customize, MCPs, con azion-docs en la lista y activo.',
    howOpencode:
      'Agrega el servidor a ~/.config/opencode/opencode.json y define AZION_TOKEN en el shell que abre OpenCode. Compruébalo con /mcps.',
    copyCommand: 'Copiar la configuración de {agent}',
    firstTask: 'Dale una primera tarea',
    firstTaskHint:
      'Pega el prompt en {agent} desde la carpeta del proyecto. Instala la CLI de Azion, ejecuta azion login en tu navegador y pregunta antes de crear algo que genere cobro.',
    copyPrompt: 'Copiar primer prompt',
    waiting: 'Esperando a {agent}',
    waitingHint: 'Cambia a Conectado con la primera llamada que {agent} haga a tu cuenta.',
    connected: 'Conectado',
    connectedHint: '{agent} llegó a tu cuenta. Ya puede crear y publicar aquí.',
    dismiss: 'Descartar configuración del agente',
    dismissTooltip: 'Descartar'
  },
  docAgentCard: {
    title: 'Tu agente de IA, fluido en Azion',
    description:
      'Un prompt le enseña la plataforma a cualquier agente de código: los nombres actuales de ' +
      'los productos, la documentación en vivo a través del servidor MCP de Azion y ' +
      'despliegues reales con la CLI.',
    asideTitle: '¿Prefieres la ruta guiada?',
    action: 'Configurar agente'
  },
  common: {
    pauseRotation: 'Pausar rotación',
    resumeRotation: 'Reanudar rotación',
    pauseScrolling: 'Pausar desplazamiento',
    resumeScrolling: 'Reanudar desplazamiento',
    pauseAnimation: 'Pausar animación',
    playAnimation: 'Reproducir animación',
    copy: 'Copiar',
    copied: 'Copiado',
    newTab: '(se abre en una pestaña nueva)'
  },
  newsletterSection: {
    email: 'Correo electrónico'
  },
  dataTable: {
    loadingMore: 'Cargando más filas',
    loadMore: 'Cargar más',
    noMoreRows: 'No hay más filas',
    reorderColumn: 'Orden',
    reorderHandle: 'Reordenar {name}, posición {position} de {total}',
    reorderHint:
      'Arrastra, haz clic para ver el menú, o pulsa Flecha arriba o Flecha abajo para mover.',
    reorderLocked: 'Quita el orden para reordenar las filas.',
    reorderMoved: '{name} movido a la posición {position} de {total}.',
    reorderDropped: '{name} soltado en la posición {position} de {total}.',
    reorderCancelled: 'Reordenación cancelada.',
    columnMoved: '{name} se movió a la posición {position} de {total}.',
    columnMoveCancelled: 'Movimiento cancelado.'
  },
  markdownEditor: {
    label: 'Mensaje',
    toolbar: 'Formato',
    showFormatting: 'Mostrar formato',
    bold: 'Negrita',
    italic: 'Cursiva',
    link: 'Enlace',
    bulletedList: 'Lista con viñetas',
    numberedList: 'Lista numerada',
    quote: 'Cita',
    code: 'Código',
    codeBlock: 'Bloque de código',
    rule: 'Divisor',
    expand: 'Expandir',
    collapse: 'Contraer',
    shortcut: '{label} ({keys})',
    linkPlaceholder: 'url',
    emptyTitle: 'Nada que previsualizar',
    previewLoading: 'Cargando la vista previa',
    mentionMenu: 'Personas',
    mentionResults: {
      one: '{count} persona',
      other: '{count} personas'
    }
  },
  contributionGraph: {
    roleDescription: 'calendario de contribuciones',
    label: 'Contribuciones',
    loading: 'Cargando contribuciones',
    noData: 'Sin actividad registrada',
    errorTitle: 'No se cargaron las contribuciones',
    hint: 'Selecciona un día para ver su actividad',
    hintTouch: 'Toca un día para ver su actividad',
    less: 'Menos',
    more: 'Más',
    dayLabel: {
      one: '{count} contribución el {date}',
      other: '{count} contribuciones el {date}'
    },
    dayZero: 'Sin contribuciones el {date}'
  }
}
