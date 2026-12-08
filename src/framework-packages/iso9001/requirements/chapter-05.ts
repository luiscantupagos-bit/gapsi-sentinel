/**
 * ISO 9001:2015 — Capítulo 5 «Liderazgo» (requisitos).
 *
 * GENERADO por script a partir de la fuente funcional entregada por el usuario
 * (catálogo de la herramienta de auditoría SGC ISO 9001). El texto normativo
 * (summary / requirementText) es PARÁFRASIS propia —no reproduce el texto oficial
 * de la norma (copyright)—; la guía práctica (documentos, registros, preguntas,
 * no conformidades posibles, brechas, indicadores, evidencia) se conserva de la
 * fuente. Las «NOTA SECTORIAL» son buenas prácticas del sector alimentario, NO
 * requisitos de la norma, y NO se puntúan como tales.
 *
 * No editar a mano: regenerar desde el script de construcción del package.
 */
import type { RequirementDefinition } from '@/features/audit-engine';

export const CHAPTER_5_REQUIREMENTS: readonly RequirementDefinition[] = [
  {
    logicalId: 'iso9001-2015-5-1-1',
    sectionLogicalId: 'iso9001-2015-sec-5',
    code: '5.1.1',
    title: 'Generalidades',
    position: 6,
    summary:
      'La alta dirección demuestra liderazgo y compromiso con el SGC: rendición de cuentas, política y objetivos, integración, enfoque a procesos y riesgos, recursos, comunicación, resultados, mejora y apoyo a otros líderes.',
    requirementText:
      'La alta dirección evidencia liderazgo y compromiso con el SGC: asume la rendición de cuentas por su eficacia; asegura que la política y los objetivos de calidad sean coherentes con el contexto y la estrategia y se integren en los procesos de negocio; promueve el enfoque a procesos y el pensamiento basado en riesgos; dispone los recursos necesarios; comunica la importancia del SGC y de cumplir sus requisitos; vela por que el sistema logre sus resultados; dirige y apoya a las personas; impulsa la mejora; y respalda a otros roles de gestión en el ejercicio de su liderazgo.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Participación de la dirección en revisiones por la dirección, con decisiones y asignación de recursos.\nObjetivos de calidad alineados al plan estratégico y a presupuestos.\nComunicados o reuniones donde la dirección transmite la importancia del SGC.\nAprobación de recursos (personal, equipos, sistemas) derivados de necesidades del SGC.',
    documents: [
      'Plan estratégico y presupuesto anual.',
      'Política y objetivos de calidad.',
      'Programa de comunicación interna.',
    ],
    records: [
      'Minutas de revisión por la dirección firmadas.',
      'Aprobaciones de inversión o contratación relacionadas con el SGC.',
      'Registros de reuniones de seguimiento de indicadores con la dirección.',
    ],
    interviews: [
      'Director general: cómo rinde cuentas de la eficacia del SGC y qué decisiones ha tomado.',
      'Gerentes de área: qué apoyo reciben de la dirección para liderar la calidad.',
      'Personal operativo: qué mensajes de la dirección conocen sobre calidad.',
    ],
    observations: [
      'Presencia de la dirección en piso o en reuniones operativas de calidad.',
      'Si los requisitos del SGC están integrados en herramientas de negocio (ERP, WMS, KPI comerciales).',
    ],
    indicators: [
      'Cumplimiento de objetivos de calidad (objetivos cumplidos / objetivos totales × 100).',
      'Porcentaje de acuerdos de revisión por la dirección cerrados en plazo.',
    ],
    acceptableEvidence: [
      'Minuta de revisión por la dirección donde el director aprueba una cámara de refrigeración adicional por riesgo de capacidad y da seguimiento a su implementación.',
      'El director conoce los indicadores clave del SGC y explica decisiones tomadas con base en ellos.',
    ],
    commonGaps: [
      'La dirección delega todo el SGC al responsable de calidad y desconoce sus resultados.',
      'Recursos solicitados para el SGC sin respuesta ni seguimiento.',
      'Requisitos del SGC gestionados en paralelo, sin integración con la operación comercial.',
    ],
    possibleNonconformities: [
      'La alta dirección no puede demostrar su responsabilidad y rendición de cuentas por la eficacia del SGC.',
      'Recursos necesarios para cumplir requisitos del SGC no se proporcionan, afectando la conformidad.',
      'No hay evidencia de que la dirección promueva la mejora ni el pensamiento basado en riesgos.',
    ],
    suggestedEvidence: [
      'Minutas de revisión por la dirección.',
      'Plan estratégico con objetivos de calidad.',
      'Presupuesto con partidas del SGC.',
      'Comunicados de la dirección sobre calidad.',
      'Actas de reuniones de indicadores.',
      'Aprobaciones de proyectos de mejora.',
      'Programa de reconocimiento al personal.',
    ],
    auditQuestions: [
      '¿Cómo rinde cuentas usted sobre la eficacia del SGC y ante quién?',
      '¿Qué recursos ha aprobado en el último año para el SGC y por qué?',
      '¿Cómo se integran los requisitos de calidad en los procesos comerciales y logísticos?',
      '¿Cómo promueve el pensamiento basado en riesgos entre sus gerentes?',
      '¿Qué mejora reciente impulsó la dirección y qué resultado tuvo?',
    ],
    relatedProcesses: ['Dirección', 'Sistema de gestión de calidad', 'Recursos humanos'],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-5-1-2',
    sectionLogicalId: 'iso9001-2015-sec-5',
    code: '5.1.2',
    title: 'Enfoque al cliente',
    position: 7,
    summary:
      'La alta dirección sostiene el enfoque al cliente: cumplir sus requisitos y los legales, abordar riesgos y oportunidades, y mantener el foco en su satisfacción.',
    requirementText:
      'La alta dirección demuestra compromiso con el enfoque al cliente asegurando que se determinen, comprendan y cumplan de forma sistemática los requisitos del cliente y los legales y reglamentarios aplicables, que se identifiquen y aborden los riesgos y oportunidades que puedan afectar la conformidad de productos y servicios, y que se conserve el foco en incrementar la satisfacción del cliente.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Requisitos de clientes y legales aplicables (etiquetado en español, requisitos aduanales) identificados y cumplidos.\nRiesgos que afectan al cliente (desabasto, caducidad corta, retrasos en entrega) en la matriz de riesgos con acciones.\nRevisión por la dirección de quejas, satisfacción y desempeño de entrega.\nAcciones impulsadas por la dirección para aumentar la satisfacción del cliente.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito sanitario (NOM-251 / regulación aplicable): el etiquetado en español y demás requisitos sanitarios de producto importado forman parte de los requisitos legales que la dirección debe asegurar que se cumplan.',
    documents: [
      'Listado de requisitos legales y de clientes.',
      'Matriz de riesgos y oportunidades.',
      'Procedimiento de atención a quejas.',
    ],
    records: [
      'Resultados de encuestas de satisfacción.',
      'Reportes de quejas y devoluciones analizados por la dirección.',
      'Minutas de revisión por la dirección con el punto de satisfacción del cliente.',
    ],
    interviews: [
      'Dirección: cómo conoce el nivel de satisfacción y qué decisiones ha tomado.',
      'Gerente comercial: requisitos clave de clientes y cumplimiento.',
      'Atención a clientes: cómo escala quejas relevantes a la dirección.',
    ],
    observations: [
      'Aplicación de requisitos de clientes en surtido y embarque (vida de anaquel mínima, citas de entrega).',
      'Productos importados con etiquetado conforme antes de su venta.',
    ],
    indicators: [
      'Índice de satisfacción del cliente (puntaje promedio de encuesta).',
      'Quejas por cada 1,000 pedidos entregados.',
      'Entregas a tiempo y completas (OTIF): pedidos OTIF / pedidos totales × 100.',
    ],
    acceptableEvidence: [
      'Revisión por la dirección que analiza el OTIF por cliente y aprueba un plan para reducir faltantes con un cliente de autoservicio.',
      'Matriz de riesgos con el riesgo de retraso aduanal y acción de inventario de seguridad para clientes clave.',
    ],
    commonGaps: [
      'Quejas atendidas caso por caso sin análisis de tendencias por la dirección.',
      'Satisfacción del cliente medida pero sin acciones derivadas.',
      'Requisitos legales de etiquetado identificados parcialmente.',
    ],
    possibleNonconformities: [
      'Se entregan productos que incumplen requisitos del cliente o legales aplicables de manera recurrente.',
      'No se determinaron riesgos que afectan la conformidad del producto o la satisfacción del cliente.',
      'No hay evidencia de que la dirección dé seguimiento a la satisfacción del cliente.',
    ],
    suggestedEvidence: [
      'Encuestas de satisfacción del cliente.',
      'Reporte de quejas y devoluciones.',
      'Indicador OTIF por cliente.',
      'Listado de requisitos legales aplicables.',
      'Manuales de proveedor de clientes.',
      'Matriz de riesgos enfocada al cliente.',
      'Minutas de revisión por la dirección.',
    ],
    auditQuestions: [
      '¿Cómo asegura la dirección que se cumplen los requisitos de los clientes y los legales aplicables?',
      '¿Qué riesgos identificaron que puedan afectar la satisfacción del cliente y qué hicieron al respecto?',
      '¿Cuál es su nivel de satisfacción del cliente y cómo ha evolucionado?',
      'Muéstreme una queja relevante y cómo llegó a conocimiento de la dirección.',
      '¿Qué acción concreta tomó la dirección para aumentar la satisfacción del cliente este año?',
    ],
    relatedProcesses: [
      'Dirección',
      'Comercialización y ventas',
      'Atención a clientes',
      'Entrega',
      'Devoluciones',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-5-2-1',
    sectionLogicalId: 'iso9001-2015-sec-5',
    code: '5.2.1',
    title: 'Establecimiento de la política de la calidad',
    position: 8,
    summary:
      'Establecer una política de la calidad apropiada al contexto, que enmarque los objetivos y comprometa el cumplimiento de requisitos y la mejora continua.',
    requirementText:
      'La alta dirección establece, implementa y mantiene una política de la calidad apropiada al propósito y contexto de la organización y que apoya su dirección estratégica, sirve de marco para los objetivos de la calidad e incluye el compromiso de cumplir los requisitos aplicables y de mejorar de forma continua el SGC.',
    documentedInformation: 'Mantener: política de la calidad (ver 5.2.2 a).',
    expectedEvidence:
      'Política de calidad aprobada por la alta dirección, con fecha y versión.\nPolítica que refleja el negocio de importación y distribución de alimentos, no un texto genérico.\nCompromisos explícitos de cumplir requisitos aplicables y de mejora continua.\nObjetivos de calidad derivados de los enunciados de la política.',
    documents: [
      'Política de calidad vigente.',
      'Objetivos de calidad con vínculo a la política.',
      'Plan estratégico.',
    ],
    records: [
      'Aprobación y revisiones de la política en revisión por la dirección.',
      'Historial de versiones de la política.',
    ],
    interviews: [
      'Director general: cómo se elaboró la política y cómo apoya la estrategia.',
      'Responsable del SGC: cómo se derivan los objetivos de la política.',
    ],
    observations: [
      'Coherencia entre la política y las prácticas reales de servicio al cliente y logística.',
    ],
    indicators: [
      'Porcentaje de enunciados de la política con al menos un objetivo medible asociado.',
    ],
    acceptableEvidence: [
      'Política que compromete a entregar alimentos importados conformes, a tiempo y con trazabilidad de lote, a cumplir requisitos aplicables y a mejorar continuamente, con objetivos OTIF y quejas derivados.',
      'Política revisada en la última revisión por la dirección y confirmada como vigente.',
    ],
    commonGaps: [
      'Política genérica sin relación con el negocio ni con su estrategia.',
      'Enunciados de la política sin objetivos que los aterricen.',
      'Política no revisada tras cambios estratégicos relevantes.',
    ],
    possibleNonconformities: [
      'La política no incluye el compromiso de cumplir requisitos aplicables o de mejora continua.',
      'No existe una política de calidad establecida por la alta dirección.',
    ],
    suggestedEvidence: [
      'Política de calidad firmada.',
      'Matriz política-objetivos.',
      'Minuta de aprobación de la política.',
      'Historial de versiones.',
      'Plan estratégico.',
      'Presentación de la política al personal.',
    ],
    auditQuestions: [
      '¿Cómo se definió la política de calidad y quién la aprobó?',
      '¿Cómo refleja la política el propósito y la estrategia de la empresa?',
      '¿Qué objetivos de calidad se derivan de cada compromiso de la política?',
      '¿Cuándo se revisó la política por última vez y qué se concluyó?',
    ],
    relatedProcesses: ['Dirección', 'Sistema de gestión de calidad'],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-5-2-2',
    sectionLogicalId: 'iso9001-2015-sec-5',
    code: '5.2.2',
    title: 'Comunicación de la política de la calidad',
    position: 9,
    summary:
      'La política de la calidad debe estar documentada, comunicarse y entenderse internamente y estar disponible a las partes interesadas pertinentes.',
    requirementText:
      'La política de la calidad se mantiene como información documentada, se comunica, entiende y aplica dentro de la organización y está disponible para las partes interesadas pertinentes cuando corresponde.',
    documentedInformation:
      'Mantener: política de la calidad como información documentada disponible.',
    expectedEvidence:
      'Política publicada en áreas visibles (andén, almacén, oficinas) y en el portal interno.\nRegistros de difusión de la política en inducción y capacitaciones.\nPersonal que explica con sus palabras cómo la política aplica a su trabajo.\nPolítica disponible para clientes o proveedores (sitio web, contratos, presentaciones).',
    documents: [
      'Política de calidad controlada.',
      'Programa de inducción que incluye la política.',
      'Plan de comunicación interna.',
    ],
    records: [
      'Listas de asistencia a difusión de la política.',
      'Evaluaciones de comprensión en inducción.',
      'Evidencia de envío de la política a partes interesadas que la solicitaron.',
    ],
    interviews: [
      'Montacarguista o surtidor: qué dice la política y cómo la aplica en su actividad.',
      'Chofer o coordinador de rutas: cómo su trabajo contribuye a la política.',
      'Recursos humanos: cómo se comunica la política al personal nuevo.',
    ],
    observations: [
      'Política vigente publicada, sin versiones obsoletas en exhibición.',
      'Acceso a la política en el sitio web o documentos para clientes.',
    ],
    indicators: [
      'Porcentaje de personal entrevistado que explica la política (respuestas adecuadas / entrevistados × 100).',
      'Porcentaje de personal nuevo con inducción en política (inducidos / ingresos × 100).',
    ],
    acceptableEvidence: [
      'Surtidor explica que la política le exige surtir el lote correcto y por FEFO para entregar sin errores.',
      'Política publicada en el sitio web y anexada al manual para transportistas.',
    ],
    commonGaps: [
      'Personal que solo recita la política sin entender cómo aplica a su trabajo.',
      'Versión obsoleta de la política exhibida en alguna área.',
      'Política no disponible para partes interesadas que la requieren.',
    ],
    possibleNonconformities: [
      'La política no está disponible como información documentada.',
      'El personal operativo desconoce la política y no hay evidencia de su comunicación.',
    ],
    suggestedEvidence: [
      'Política publicada en áreas de trabajo.',
      'Listas de asistencia a difusión.',
      'Programa de inducción.',
      'Evaluaciones de comprensión.',
      'Publicación en sitio web.',
      'Comunicados internos.',
      'Correos de envío a clientes o proveedores.',
    ],
    auditQuestions: [
      '¿Cómo se comunica la política de calidad al personal nuevo y al existente?',
      '¿Qué significa la política para usted en su puesto? (entrevista en piso)',
      '¿Dónde está disponible la política para clientes y proveedores?',
      '¿Cómo verifican que el personal entiende y aplica la política?',
      'Muéstreme la versión exhibida en el almacén y compárela con la controlada.',
    ],
    relatedProcesses: ['Dirección', 'Sistema de gestión de calidad', 'Recursos humanos'],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-5-3',
    sectionLogicalId: 'iso9001-2015-sec-5',
    code: '5.3',
    title: 'Roles, responsabilidades y autoridades en la organización',
    position: 10,
    summary:
      'Asignar, comunicar y hacer entender las responsabilidades y autoridades clave del SGC (conformidad, salidas de proceso, reporte de desempeño, enfoque al cliente e integridad ante cambios).',
    requirementText:
      'La alta dirección asegura que las responsabilidades y autoridades de los roles pertinentes se asignen, comuniquen y comprendan en toda la organización, y asigna autoridad para que el SGC sea conforme con la norma, los procesos entreguen sus salidas previstas, se informe el desempeño del SGC y sus oportunidades de mejora, se promueva el enfoque al cliente y se preserve la integridad del sistema cuando se planifican e implementan cambios.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Organigrama vigente y descripciones de puesto con responsabilidades y autoridades del SGC.\nNombramiento formal del responsable de los incisos a) a e).\nAutoridades definidas para liberar producto, retener lotes y autorizar devoluciones.\nReportes de desempeño del SGC entregados a la alta dirección.',
    documents: [
      'Organigrama.',
      'Descripciones de puesto.',
      'Matriz de responsabilidades y autoridades.',
      'Carta de nombramiento del responsable del SGC.',
    ],
    records: [
      'Firmas de recepción de descripciones de puesto.',
      'Reportes periódicos de desempeño del SGC a la dirección.',
      'Registros de gestión de cambios con responsables asignados.',
    ],
    interviews: [
      'Responsable del SGC: autoridad para asegurar conformidad e informar a la dirección.',
      'Inspector de recepción: quién puede rechazar o retener un lote.',
      'Gerente de almacén: quién autoriza ajustes de inventario y devoluciones.',
    ],
    observations: [
      'Si quien libera, retiene o rechaza producto en andén tiene la autoridad asignada.',
      'Si el personal conoce a quién escalar un problema de calidad.',
    ],
    indicators: [
      'Porcentaje de puestos con descripción vigente y firmada (puestos con descripción / puestos totales × 100).',
    ],
    acceptableEvidence: [
      'Descripción de puesto del jefe de calidad con autoridad para retener lotes importados sin certificado de análisis, firmada y conocida por el personal de andén.',
      'Reporte mensual del responsable del SGC a la dirección con indicadores y oportunidades de mejora.',
    ],
    commonGaps: [
      'Descripciones de puesto desactualizadas respecto al organigrama.',
      'Autoridades informales no documentadas ni comunicadas.',
      'Cambios organizacionales implementados sin evaluar su efecto en el SGC.',
    ],
    possibleNonconformities: [
      'No se asignó la responsabilidad y autoridad para alguno de los incisos a) a e).',
      'Personal libera o rechaza producto sin autoridad asignada.',
      'Un cambio relevante (nuevo almacén o sistema) afectó la integridad del SGC sin planificación.',
    ],
    suggestedEvidence: [
      'Organigrama vigente.',
      'Descripciones de puesto firmadas.',
      'Matriz RACI del SGC.',
      'Nombramiento del responsable del SGC.',
      'Reportes de desempeño a la dirección.',
      'Registro de gestión de cambios.',
      'Matriz de autoridades de liberación y retención.',
    ],
    auditQuestions: [
      '¿Quién es responsable de asegurar que el SGC cumple la norma y cómo se le asignó esa autoridad?',
      '¿Quién puede retener o rechazar un lote en recepción y cómo lo sabe el personal?',
      '¿Cómo informa el responsable del SGC el desempeño a la alta dirección?',
      '¿Quién promueve el enfoque al cliente y cómo lo hace en la operación?',
      '¿Cómo se mantuvo la integridad del SGC en el último cambio organizacional o de sistemas?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Recursos humanos',
      'Inspección y liberación',
    ],
    critical: false,
  },
];
