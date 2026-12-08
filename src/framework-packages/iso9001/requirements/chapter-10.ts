/**
 * ISO 9001:2015 — Capítulo 10 «Mejora» (requisitos).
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

export const CHAPTER_10_REQUIREMENTS: readonly RequirementDefinition[] = [
  {
    logicalId: 'iso9001-2015-10-1',
    sectionLogicalId: 'iso9001-2015-sec-10',
    code: '10.1',
    title: 'Generalidades',
    position: 62,
    summary:
      'Identificar y seleccionar oportunidades de mejora e implementar acciones para cumplir requisitos del cliente y aumentar su satisfacción (mejorar productos, reducir efectos no deseados y mejorar el SGC).',
    requirementText:
      'La organización identifica y selecciona oportunidades de mejora e implementa las acciones necesarias para cumplir los requisitos del cliente y aumentar su satisfacción, incluyendo mejorar los productos y servicios para atender necesidades y expectativas presentes y futuras, corregir, prevenir o reducir los efectos no deseados y mejorar el desempeño y la eficacia del SGC. La mejora puede lograrse mediante corrección, acción correctiva, mejora continua, cambio disruptivo, innovación o reorganización.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Cartera o bitácora de proyectos de mejora con origen, objetivo, responsable y resultados.\nMejoras al servicio orientadas al cliente (p.ej. ventanas de entrega, rastreo de pedidos, reducción de tiempos).\nAcciones para reducir efectos no deseados como devoluciones, mermas o faltantes.\nEvidencia de mejoras al SGC (digitalización de registros, simplificación de procesos).',
    documents: [
      'Procedimiento de mejora.',
      'Formato de propuesta o ficha de proyecto de mejora.',
      'Plan anual de mejora.',
    ],
    records: [
      'Bitácora de proyectos de mejora.',
      'Resultados antes/después de mejoras.',
      'Sugerencias del personal evaluadas.',
    ],
    interviews: [
      'Dirección: cómo se seleccionan y priorizan las oportunidades de mejora.',
      'Responsable de proyecto de mejora: objetivo, resultado y cómo se midió.',
      'Personal operativo: si ha propuesto mejoras y qué pasó con ellas.',
    ],
    observations: [
      'Mejoras implementadas visibles (señalización, ubicaciones, uso de escáneres).',
      'Uso de nuevas prácticas derivadas de proyectos de mejora.',
    ],
    indicators: [
      'Proyectos de mejora concluidos con resultado medido (número por año).',
      'Ahorro o reducción lograda (%) respecto a la línea base del proyecto.',
      'Sugerencias implementadas (%) = sugerencias implementadas / sugerencias recibidas x 100.',
    ],
    acceptableEvidence: [
      'Proyecto de reducción de errores de surtido con escaneo de código de barras que bajó errores de 1.2% a 0.3%.',
      'Nueva opción de rastreo de pedidos para clientes derivada de quejas por falta de información de entrega.',
    ],
    commonGaps: [
      'Mejoras identificadas sin selección ni priorización.',
      'Proyectos de mejora sin línea base ni medición de resultado.',
      'Mejoras centradas solo en costo sin relación con requisitos del cliente.',
    ],
    possibleNonconformities: [
      'No hay evidencia de que la organización identifique y seleccione oportunidades de mejora ni implemente acciones.',
      'No se toman acciones ante efectos no deseados conocidos y recurrentes.',
    ],
    suggestedEvidence: [
      'Bitácora de proyectos de mejora.',
      'Fichas de proyecto con línea base y resultado.',
      'Buzón o registro de sugerencias.',
      'Minutas de comité de mejora.',
      'Reportes antes/después.',
      'Plan anual de mejora.',
    ],
    auditQuestions: [
      '¿Cómo identifican y eligen las oportunidades de mejora?',
      'Muéstreme un proyecto de mejora concluido: ¿cuál era la línea base y qué resultado obtuvieron?',
      '¿Qué mejoras han hecho para atender necesidades futuras de sus clientes?',
      'Al personal operativo: ¿ha propuesto alguna mejora? ¿Qué pasó con ella?',
      '¿Cómo ha mejorado la eficacia del sistema en el último año?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Comercialización y ventas',
      'Atención a clientes',
      'Preparación de pedidos y surtido',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-10-2-1',
    sectionLogicalId: 'iso9001-2015-sec-10',
    code: '10.2.1',
    title: 'Tratamiento de la no conformidad y acción correctiva',
    position: 63,
    summary:
      'Ante una no conformidad (incluidas las de quejas), reaccionar y corregir, evaluar y eliminar causas, implementar acciones proporcionales, revisar su eficacia y actualizar riesgos y el SGC.',
    requirementText:
      'Cuando ocurre una no conformidad, incluidas las derivadas de quejas, la organización reacciona para controlarla y corregirla y hace frente a sus consecuencias; evalúa la necesidad de eliminar sus causas para que no se repita ni ocurra en otro lugar mediante su revisión y análisis, la determinación de causas y la verificación de no conformidades similares; implementa las acciones requeridas; revisa su eficacia; actualiza, si es necesario, los riesgos y oportunidades y el propio SGC. Las acciones correctivas son proporcionales a los efectos de las no conformidades encontradas.',
    documentedInformation:
      'No exige información documentada en este subnumeral; la evidencia se conserva según 10.2.2.',
    expectedEvidence:
      'Registro de NC y quejas con corrección inmediata (bloqueo de lote, reposición, nota de crédito).\nAnálisis de causa raíz (5 porqués, Ishikawa) documentado para NC relevantes.\nRevisión de extensión: verificación de otros lotes, clientes, rutas o almacenes con la misma situación.\nVerificación de eficacia con datos posteriores a la implementación.\nActualización de matriz de riesgos o documentos del SGC cuando la acción lo requiere.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito sanitario (NOM-251 / regulación aplicable): cuando la NC implique riesgo a la salud se debe aplicar el procedimiento de retiro de producto y notificar a la autoridad según corresponda.',
    documents: [
      'Procedimiento de no conformidades y acciones correctivas.',
      'Procedimiento de atención a quejas.',
      'Formato de acción correctiva (RAC/CAPA).',
      'Procedimiento de control de producto no conforme.',
    ],
    records: [
      'Bitácora de NC y quejas.',
      'Formatos de acción correctiva con análisis de causa.',
      'Verificaciones de eficacia.',
      'Registros de bloqueo y disposición de producto.',
    ],
    interviews: [
      'Responsable del SGC: criterio para decidir cuándo se requiere acción correctiva y cómo se verifica eficacia.',
      'Atención a clientes: cómo una queja se convierte en NC y se da seguimiento.',
      'Jefe de almacén o logística: acciones tomadas en una NC reciente y su resultado.',
      'Dirección: cómo asegura que las acciones son proporcionales al impacto.',
    ],
    observations: [
      'Producto bloqueado o segregado identificado en almacén con estatus en sistema.',
      'Implementación en piso de acciones correctivas cerradas (p.ej. cambio de método de estiba o surtido).',
    ],
    indicators: [
      'Acciones correctivas eficaces (%) = acciones eficaces / acciones verificadas x 100.',
      'Días promedio de cierre de acciones correctivas.',
      'NC recurrentes (%) = NC repetidas por la misma causa / NC totales x 100.',
    ],
    acceptableEvidence: [
      'Queja por entrega de producto con caducidad corta: nota de crédito, análisis 5 porqués (FEFO no aplicado en WMS), configuración corregida y cero quejas en 3 meses.',
      'NC de auditoría en recepción con revisión de otras sucursales y actualización de la matriz de riesgos.',
    ],
    commonGaps: [
      'Acciones correctivas que solo aplican corrección sin análisis de causa.',
      "Causa raíz atribuida a 'error humano' sin mayor análisis.",
      'Verificación de eficacia realizada al cerrar la acción sin datos posteriores.',
      'Quejas atendidas comercialmente sin registrarse como NC.',
    ],
    possibleNonconformities: [
      'Una NC o queja relevante no tuvo corrección ni control de sus consecuencias.',
      'No se determinaron causas ni se evaluó la necesidad de acción correctiva ante NC recurrentes.',
      'Acciones correctivas cerradas sin revisión de su eficacia.',
    ],
    suggestedEvidence: [
      'Bitácora de no conformidades.',
      'Formato RAC/CAPA.',
      'Análisis 5 porqués o Ishikawa.',
      'Registro de quejas de clientes.',
      'Registros de bloqueo y disposición de lote.',
      'Notas de crédito asociadas a NC.',
      'Verificación de eficacia.',
      'Matriz de riesgos actualizada.',
    ],
    auditQuestions: [
      'Elija una queja reciente: ¿cómo reaccionaron y cómo atendieron sus consecuencias con el cliente?',
      '¿Cómo deciden si una NC requiere acción correctiva?',
      'Muéstreme el análisis de causa de una NC y cómo revisaron si ocurría en otros lotes o clientes.',
      '¿Cómo y cuándo verifican la eficacia de las acciones correctivas?',
      '¿Alguna acción correctiva llevó a actualizar riesgos o cambiar el sistema?',
      'En almacén: muéstreme cómo se identifica el producto bloqueado por una NC.',
    ],
    relatedProcesses: [
      'Sistema de gestión de calidad',
      'Atención a clientes',
      'Devoluciones',
      'Inspección y liberación',
      'Almacenamiento',
      'Preparación de pedidos y surtido',
      'Entrega',
      'Dirección',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-10-2-2',
    sectionLogicalId: 'iso9001-2015-sec-10',
    code: '10.2.2',
    title: 'Información documentada de no conformidades y acciones correctivas',
    position: 64,
    summary:
      'Conservar información documentada de la naturaleza de las no conformidades, las acciones tomadas y los resultados de las acciones correctivas.',
    requirementText:
      'La organización conserva información documentada como evidencia de la naturaleza de las no conformidades y de cualquier acción posterior, así como de los resultados de las acciones correctivas.',
    documentedInformation:
      'Conservar: información documentada de la naturaleza de las no conformidades, las acciones tomadas posteriormente y los resultados de las acciones correctivas.',
    expectedEvidence:
      'Registro de cada NC con descripción, fecha, origen, producto/lote, cliente y acciones tomadas.\nFormatos de acción correctiva con resultado y verificación de eficacia.\nTrazabilidad entre queja, NC, nota de crédito y acción correctiva.\nConservación de registros por el tiempo definido en el control de registros.',
    documents: [
      'Procedimiento de no conformidades y acciones correctivas.',
      'Procedimiento de control de información documentada.',
      'Formato de registro de NC.',
    ],
    records: [
      'Bitácora o sistema de NC.',
      'RAC/CAPA cerradas con resultados.',
      'Evidencias anexas (fotos, reportes, correos con cliente).',
    ],
    interviews: [
      'Responsable del SGC: cómo se registran y resguardan las NC y sus resultados.',
      'Usuarios del sistema de NC: cómo capturan la información y evidencias.',
    ],
    observations: [
      'Acceso al sistema o archivo de NC y facilidad de recuperar un caso.',
      'Integridad de los registros (sin campos vacíos, con fechas y responsables).',
    ],
    indicators: [
      'Registros completos (%) = NC con todos los campos y resultado / NC registradas x 100.',
      'NC con resultado de acción correctiva documentado (%).',
    ],
    acceptableEvidence: [
      'Sistema de tickets donde cada NC tiene descripción, lote, acciones, causa, resultado y verificación de eficacia.',
      'Expediente de NC por daño en transporte con fotos, evidencias de entrega, nota de crédito y resultado de la acción con el transportista.',
    ],
    commonGaps: [
      'Registros incompletos sin descripción clara de la NC.',
      'Resultados de acciones correctivas no documentados o solo verbales.',
      'Registros dispersos en correos sin consolidación.',
    ],
    possibleNonconformities: [
      'No se conserva evidencia de la naturaleza de las NC ni de las acciones tomadas.',
      'No existen registros de los resultados de las acciones correctivas.',
    ],
    suggestedEvidence: [
      'Bitácora de NC.',
      'Formatos RAC/CAPA cerrados.',
      'Expedientes de quejas.',
      'Fotografías y evidencias de entrega.',
      'Notas de crédito relacionadas.',
      'Registros de verificación de eficacia.',
    ],
    auditQuestions: [
      'Muéstreme el registro de las últimas cinco NC; ¿dónde está la descripción y las acciones tomadas?',
      '¿Dónde se documenta el resultado de cada acción correctiva?',
      '¿Cuánto tiempo conservan estos registros y dónde?',
      '¿Cómo relacionan una queja con su NC, nota de crédito y acción correctiva?',
    ],
    relatedProcesses: [
      'Sistema de gestión de calidad',
      'Atención a clientes',
      'Devoluciones',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-10-3',
    sectionLogicalId: 'iso9001-2015-sec-10',
    code: '10.3',
    title: 'Mejora continua',
    position: 65,
    summary:
      'Mejorar de forma continua la conveniencia, adecuación y eficacia del SGC usando los resultados del análisis y las salidas de la revisión por la dirección.',
    requirementText:
      'La organización mejora de forma continua la conveniencia, adecuación y eficacia del SGC, considerando los resultados del análisis y la evaluación y las salidas de la revisión por la dirección para determinar si existen necesidades u oportunidades que deban atenderse como parte de la mejora continua.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Tendencia favorable sostenida en indicadores clave del SGC a lo largo de varios periodos.\nOportunidades de mejora originadas en el análisis de datos (9.1.3) y en la revisión por la dirección (9.3.3) con seguimiento.\nEvidencia de metas y objetivos de calidad que se revisan y elevan al alcanzarse.\nReducción de NC recurrentes y hallazgos de auditoría entre ciclos.',
    documents: [
      'Procedimiento de mejora continua.',
      'Plan anual de mejora.',
      'Objetivos de calidad actualizados.',
    ],
    records: [
      'Tendencias multianuales de indicadores.',
      'Seguimiento de mejoras derivadas de análisis y revisión.',
      'Comparativo de hallazgos entre auditorías.',
    ],
    interviews: [
      'Dirección: qué evidencia tiene de que el sistema mejora con el tiempo.',
      'Responsable del SGC: cómo se vinculan análisis de datos y revisión con proyectos de mejora.',
    ],
    observations: [
      'Cambios sostenidos en operación resultado de mejoras previas.',
      'Uso de metodologías de mejora (PHVA, 5S, Kaizen) en áreas operativas.',
    ],
    indicators: [
      'Variación anual de indicadores clave (%) respecto al año anterior.',
      'Oportunidades de mejora de la revisión atendidas (%) = atendidas / identificadas x 100.',
    ],
    acceptableEvidence: [
      'Tendencia de tres años de entregas a tiempo de 88% a 96% con proyectos vinculados a revisiones por la dirección.',
      'Objetivo de exactitud de inventario elevado de 97% a 99% tras alcanzarse, con proyecto de conteos cíclicos.',
    ],
    commonGaps: [
      'Indicadores estancados o empeorando sin acciones.',
      'Mejoras aisladas sin vínculo con análisis de datos ni revisión por la dirección.',
      'Objetivos que no cambian por años pese a cumplirse siempre.',
    ],
    possibleNonconformities: [
      'No hay evidencia de que se consideren resultados de análisis y salidas de la revisión para determinar oportunidades de mejora.',
      'No existe evidencia de mejora continua del SGC en el periodo evaluado.',
    ],
    suggestedEvidence: [
      'Tendencias multianuales de KPI.',
      'Plan de mejora continua.',
      'Bitácora de oportunidades de mejora.',
      'Actas de revisión con acuerdos de mejora.',
      'Objetivos de calidad revisados.',
      'Comparativo de resultados de auditorías.',
    ],
    auditQuestions: [
      '¿Cómo demuestra que el sistema de gestión ha mejorado en los últimos años?',
      '¿Qué oportunidades de mejora surgieron del análisis de datos y de la última revisión por la dirección?',
      '¿Cómo deciden cuándo elevar un objetivo de calidad?',
      'Muéstreme la tendencia de un indicador clave y las acciones que la explican.',
      '¿Qué metodología de mejora aplican en piso? Deme un ejemplo.',
    ],
    relatedProcesses: ['Dirección', 'Sistema de gestión de calidad'],
    critical: false,
  },
];
