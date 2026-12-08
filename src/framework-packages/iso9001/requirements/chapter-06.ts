/**
 * ISO 9001:2015 — Capítulo 6 «Planificación» (requisitos).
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

export const CHAPTER_6_REQUIREMENTS: readonly RequirementDefinition[] = [
  {
    logicalId: 'iso9001-2015-6-1-1',
    sectionLogicalId: 'iso9001-2015-sec-6',
    code: '6.1.1',
    title: 'Determinación de riesgos y oportunidades',
    position: 11,
    summary:
      'Al planificar el SGC, determinar los riesgos y oportunidades a abordar considerando el contexto (4.1) y las partes interesadas (4.2).',
    requirementText:
      'Al planificar el SGC, la organización considera las cuestiones de 4.1 y los requisitos de las partes interesadas de 4.2 y determina los riesgos y oportunidades que debe abordar para dar confianza en que el sistema alcanzará sus resultados previstos, potenciar los efectos deseables, prevenir o reducir los indeseables y lograr la mejora.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Matriz de riesgos y oportunidades vinculada con el análisis de contexto (FODA/PESTEL) y con la matriz de partes interesadas.\nRiesgos identificados por proceso: importación, recepción, almacenamiento, surtido, distribución y atención a clientes.\nCriterios de evaluación (probabilidad × impacto) aplicados de forma consistente y con fecha de última revisión.\nOportunidades identificadas, por ejemplo nuevos proveedores, digitalización del inventario o rutas más eficientes.\nEvidencia de que la matriz se actualiza ante cambios de contexto, como nuevas regulaciones aduaneras o de etiquetado.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: integrar en la misma matriz los riesgos de calidad comercial (caducidad, daño, error de surtido) y referenciar por separado el análisis de peligros de inocuidad si existe, sin mezclar criterios.',
    documents: [
      'Procedimiento o metodología de gestión de riesgos y oportunidades.',
      'Análisis de contexto (FODA/PESTEL).',
      'Matriz de partes interesadas y sus requisitos.',
      'Mapa de procesos con riesgos asociados.',
    ],
    records: [
      'Matriz de riesgos y oportunidades con fecha y responsable.',
      'Minutas de sesiones de identificación de riesgos por proceso.',
      'Revisión por la dirección donde se analizan riesgos (9.3.2 e).',
    ],
    interviews: [
      'Dirección general: cómo se vinculan riesgos con la estrategia y el contexto.',
      'Gerente de importación/comercio exterior: riesgos de proveedores extranjeros, aduanas y tipo de cambio.',
      'Jefe de almacén: riesgos de caducidad, daños, pérdida de trazabilidad o faltantes.',
    ],
    observations: [
      'Si los riesgos declarados en la matriz coinciden con lo que ocurre en andén, almacén y embarques.',
      'Controles existentes en piso para riesgos altos (p. ej. semáforo de caducidades, doble verificación de surtido).',
    ],
    indicators: [
      '% de riesgos altos con acción definida = riesgos altos con acción / riesgos altos totales × 100.',
      'Número de riesgos materializados en el periodo (incidentes no previstos en la matriz).',
    ],
    acceptableEvidence: [
      'Matriz que identifica el riesgo de retención de mercancía en aduana por documentación incompleta y lo liga al contexto regulatorio.',
      'Oportunidad documentada de implementar escaneo de lote en surtido para reducir errores de pedido.',
    ],
    commonGaps: [
      'Matriz genérica, igual para todos los procesos, sin relación con el contexto real.',
      'Riesgos identificados solo por el área de calidad sin participación de dueños de proceso.',
      'Matriz sin actualizar después de un cambio relevante (nuevo proveedor clave, nueva bodega).',
    ],
    possibleNonconformities: [
      'No existe evidencia de que se hayan determinado riesgos y oportunidades del SGC.',
      'Riesgos evidentes y recurrentes (p. ej. devoluciones por producto caducado) no están considerados ni en contexto ni en la matriz.',
    ],
    suggestedEvidence: [
      'Matriz de riesgos y oportunidades por proceso.',
      'Análisis FODA de la empresa.',
      'Matriz de partes interesadas.',
      'Procedimiento de gestión de riesgos.',
      'Minuta de taller de riesgos con dueños de proceso.',
      'Mapa de calor de riesgos.',
      'Acta de revisión por la dirección con análisis de riesgos.',
    ],
    auditQuestions: [
      '¿Cómo determinaron los riesgos y oportunidades a partir del análisis de contexto y de las partes interesadas?',
      '¿Qué riesgos identificaron para la importación y liberación aduanal de mercancía?',
      'Muéstreme la matriz y explíqueme el criterio con el que clasifican un riesgo como alto.',
      'Durante el recorrido: ¿qué riesgo principal ve usted en su área y dónde está registrado?',
      '¿Cuándo fue la última actualización de la matriz y qué la motivó?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Importación',
      'Compras',
      'Almacenamiento',
      'Embarque y distribución',
      'Atención a clientes',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-6-1-2',
    sectionLogicalId: 'iso9001-2015-sec-6',
    code: '6.1.2',
    title: 'Planificación de acciones para riesgos y oportunidades',
    position: 12,
    summary:
      'Planificar acciones proporcionales para abordar los riesgos y oportunidades, integrarlas en los procesos del SGC y evaluar su eficacia.',
    requirementText:
      'La organización planifica las acciones para abordar los riesgos y oportunidades identificados, define cómo integrarlas e implementarlas en los procesos del SGC (4.4) y cómo evaluar su eficacia, asegurando que esas acciones sean proporcionales al impacto potencial sobre la conformidad de los productos y servicios.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Plan de acción por riesgo u oportunidad con responsable, fecha y recursos.\nAcciones integradas a procedimientos, instructivos o controles operativos de los procesos.\nEvaluación documentada de la eficacia de las acciones y reevaluación del riesgo residual.\nProporcionalidad: riesgos altos con acciones más robustas que riesgos bajos.',
    documents: [
      'Matriz de riesgos con columna de acciones y eficacia.',
      'Procedimientos actualizados que incorporan los controles derivados de riesgos.',
      'Programa o plan anual de acciones de riesgo.',
    ],
    records: [
      'Seguimiento del plan de acción con avances.',
      'Registros de verificación de eficacia (antes/después).',
      'Reevaluación del nivel de riesgo tras las acciones.',
    ],
    interviews: [
      'Dueños de proceso: qué acciones implementaron y cómo saben que funcionaron.',
      'Coordinador del SGC: cómo da seguimiento a las acciones y a su eficacia.',
    ],
    observations: [
      'Control implementado en piso derivado de la matriz (p. ej. verificación de pedimento y COA antes de ingresar a inventario).',
      'Uso real de los controles descritos, no solo en papel.',
    ],
    indicators: [
      '% de acciones cerradas en tiempo = acciones cerradas a tiempo / acciones programadas × 100.',
      '% de acciones eficaces = acciones con riesgo residual reducido / acciones evaluadas × 100.',
    ],
    acceptableEvidence: [
      'Riesgo de despacho de producto próximo a caducar atendido con regla FEFO en WMS y verificación de caducidad mínima por cliente; incidentes bajaron de 12 a 2 por trimestre.',
      'Oportunidad de consolidar rutas implementada y evaluada con el indicador de costo por entrega.',
    ],
    commonGaps: [
      'Acciones definidas sin fecha ni responsable.',
      'No se evalúa la eficacia; las acciones se cierran solo por haberse realizado.',
      'Acciones que no se reflejan en ningún procedimiento o control del proceso.',
    ],
    possibleNonconformities: [
      'Riesgos altos identificados sin acción planificada.',
      'No hay evidencia de evaluación de eficacia de las acciones tomadas.',
    ],
    suggestedEvidence: [
      'Plan de acción de riesgos y oportunidades.',
      'Matriz con riesgo inherente y residual.',
      'Procedimiento de surtido FEFO actualizado.',
      'Registro de verificación de eficacia.',
      'Minuta de seguimiento de acciones.',
      'Revisión por la dirección con estatus de acciones.',
    ],
    auditQuestions: [
      '¿Qué acciones definieron para los riesgos calificados como altos?',
      '¿Cómo incorporaron esas acciones en sus procedimientos o sistemas?',
      '¿Cómo evaluaron si la acción fue eficaz? Muéstreme el antes y después.',
      'En piso: ¿qué control nuevo se implementó en su área por un riesgo identificado?',
      '¿Cómo deciden que una acción es proporcional al riesgo?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Importación',
      'Inventarios',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-6-2-1',
    sectionLogicalId: 'iso9001-2015-sec-6',
    code: '6.2.1',
    title: 'Establecimiento de los objetivos de la calidad',
    position: 13,
    summary:
      'Fijar objetivos de la calidad medibles, coherentes con la política, pertinentes, comunicados, seguidos y actualizados, y conservarlos documentados.',
    requirementText:
      'La organización establece objetivos de la calidad en las funciones, niveles y procesos pertinentes; dichos objetivos son coherentes con la política, medibles, consideran los requisitos aplicables, son pertinentes para la conformidad de productos y servicios y la satisfacción del cliente, se les da seguimiento, se comunican y se actualizan cuando procede. La organización mantiene información documentada sobre ellos.',
    documentedInformation: 'Mantener: información documentada sobre los objetivos de la calidad.',
    expectedEvidence:
      'Tabla de objetivos por proceso con meta, fórmula, frecuencia y responsable.\nRelación explícita entre cada objetivo y un compromiso de la política de la calidad.\nGráficas de seguimiento actualizadas con datos reales.\nEvidencia de comunicación de objetivos al personal (tableros, juntas, correos).\nActualización de metas cuando se alcanzan o cambia el contexto.',
    documents: [
      'Programa/tabla de objetivos de la calidad.',
      'Política de la calidad.',
      'Fichas técnicas de indicadores.',
    ],
    records: [
      'Reportes mensuales de indicadores.',
      'Minutas de juntas de resultados.',
      'Evidencia de comunicación (listas de asistencia, fotos de tablero).',
    ],
    interviews: [
      'Dirección: cómo se definieron los objetivos y su vínculo con la política.',
      'Supervisor de almacén o surtido: cuál es su objetivo y cómo va este mes.',
      'Coordinador del SGC: cómo se da seguimiento y se actualizan.',
    ],
    observations: [
      'Tableros visibles en almacén/andén con indicadores vigentes.',
      'Conocimiento del personal operativo sobre sus metas.',
    ],
    indicators: [
      'Nivel de servicio = pedidos completos y a tiempo / pedidos totales × 100 (OTIF).',
      'Exactitud de inventario = ubicaciones sin diferencia / ubicaciones contadas × 100.',
      'Quejas por cada 1,000 pedidos entregados.',
      '% de mercancía mermada por caducidad = valor mermado / valor de inventario × 100.',
    ],
    acceptableEvidence: [
      'Objetivo OTIF ≥ 96 % mensual, medido desde el ERP, publicado en tablero de embarques y revisado en junta semanal.',
      'Objetivo de devoluciones por error de surtido < 0.5 % de líneas, con responsable jefe de surtido.',
    ],
    commonGaps: [
      'Objetivos solo a nivel dirección, sin despliegue a procesos operativos.',
      'Metas que no han cambiado en años aunque se cumplen holgadamente.',
      'Personal que no conoce los objetivos de su área.',
    ],
    possibleNonconformities: [
      'No existen objetivos de la calidad documentados.',
      "Objetivos no medibles (p. ej. 'mejorar el servicio') sin métrica ni seguimiento.",
    ],
    suggestedEvidence: [
      'Tabla de objetivos de la calidad.',
      'Fichas de indicadores.',
      'Tablero de indicadores en almacén.',
      'Reporte mensual de KPI.',
      'Minuta de junta de resultados.',
      'Correo de comunicación de objetivos.',
      'Política de la calidad firmada.',
    ],
    auditQuestions: [
      '¿Cuáles son los objetivos de la calidad y cómo se relacionan con la política?',
      'Muéstreme el resultado de los últimos seis meses del objetivo de nivel de servicio.',
      'En piso: ¿cuál es el objetivo de su área y cómo van este mes?',
      '¿Cuándo fue la última vez que actualizaron una meta y por qué?',
      '¿Cómo comunican los objetivos al personal de turnos y a choferes?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Inventarios',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
      'Atención a clientes',
      'Comercialización y ventas',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-6-2-2',
    sectionLogicalId: 'iso9001-2015-sec-6',
    code: '6.2.2',
    title: 'Planificación para lograr los objetivos',
    position: 14,
    summary:
      'Planificar cómo lograr los objetivos de la calidad: actividades, recursos, responsables, plazos y forma de evaluar resultados.',
    requirementText:
      'Para alcanzar sus objetivos de la calidad, la organización define qué actividades realizará, qué recursos necesitará, quién será responsable, en qué plazo se cumplirán y cómo evaluará los resultados.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Plan de trabajo por objetivo con actividades, recursos, responsable, fecha y método de evaluación.\nAsignación real de recursos (presupuesto, personal, equipo, software).\nSeguimiento del avance de actividades en juntas periódicas.\nEvaluación de resultados contra la meta al cierre del plazo.',
    documents: ['Programa de objetivos y metas.', 'Plan anual de trabajo o presupuesto.'],
    records: [
      'Seguimiento del programa (porcentaje de avance).',
      'Minutas de revisión de avance.',
      'Evidencia de adquisición de recursos (órdenes de compra).',
    ],
    interviews: [
      'Responsable de un objetivo: qué actividades lleva y cuál es su avance.',
      'Dirección o finanzas: cómo se asignaron recursos para los objetivos.',
    ],
    observations: [
      'Implementación física de actividades planificadas (p. ej. nuevos racks, lectores de código).',
      'Coherencia entre el plan y lo que ocurre en la operación.',
    ],
    indicators: [
      '% de avance del programa = actividades completadas / actividades planificadas × 100.',
      '% de objetivos alcanzados en el periodo.',
    ],
    acceptableEvidence: [
      'Para reducir errores de surtido: implementar lectores de código de barras (recursos: 8 equipos), responsable jefe de TI, fecha junio, evaluación con % de líneas con error.',
      'Plan de capacitación en FEFO con fechas, instructor y evaluación mediante auditoría de surtido.',
    ],
    commonGaps: [
      "Planes sin fechas o con responsables genéricos ('el área').",
      'No se define cómo se evaluará el resultado.',
      'Actividades vencidas sin reprogramación ni análisis.',
    ],
    possibleNonconformities: [
      'Objetivos sin ninguna planificación de cómo lograrlos.',
      'Objetivos incumplidos repetidamente sin evidencia de actividades o recursos asignados.',
    ],
    suggestedEvidence: [
      'Programa de objetivos y metas.',
      'Diagrama de Gantt de proyectos de mejora.',
      'Presupuesto aprobado.',
      'Minuta de seguimiento.',
      'Órdenes de compra de recursos.',
      'Reporte de evaluación de resultados.',
    ],
    auditQuestions: [
      '¿Qué actividades definieron para alcanzar el objetivo de exactitud de inventario?',
      '¿Quién es responsable y cuál es la fecha compromiso?',
      '¿Qué recursos se aprobaron y cómo lo demuestran?',
      '¿Cómo evaluarán si las actividades lograron el objetivo?',
      'Si una actividad está atrasada, ¿qué hacen?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Inventarios',
      'Preparación de pedidos y surtido',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-6-3',
    sectionLogicalId: 'iso9001-2015-sec-6',
    code: '6.3',
    title: 'Planificación de los cambios',
    position: 15,
    summary:
      'Ejecutar de forma planificada los cambios al SGC considerando su propósito y consecuencias, la integridad del sistema, los recursos y las responsabilidades.',
    requirementText:
      'Cuando la organización determina que el SGC requiere cambios, estos se llevan a cabo de manera planificada (4.4), considerando el propósito del cambio y sus posibles consecuencias, la integridad del SGC, la disponibilidad de recursos y la asignación o reasignación de responsabilidades y autoridades.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Solicitudes o planes de cambio documentados (nuevo almacén, cambio de WMS, nuevo proceso de importación, reestructura).\nAnálisis de consecuencias y riesgos antes de implementar el cambio.\nActualización de procesos, documentos, responsabilidades y capacitación afectados.\nVerificación posterior de que el SGC sigue funcionando (integridad).',
    documents: [
      'Procedimiento de gestión del cambio.',
      'Plan de proyecto del cambio.',
      'Organigrama y descripciones de puesto actualizados.',
    ],
    records: [
      'Formato de solicitud/análisis de cambio aprobado.',
      'Lista de verificación de implementación del cambio.',
      'Registros de capacitación derivados del cambio.',
    ],
    interviews: [
      'Dirección o gerente de operaciones: último cambio relevante y cómo se planificó.',
      'TI: migración de sistemas y cómo se protegió la información y trazabilidad.',
    ],
    observations: [
      'Si los documentos en piso reflejan el cambio implementado.',
      'Si el personal conoce nuevas responsabilidades asignadas.',
    ],
    indicators: [
      '% de cambios con análisis previo = cambios analizados / cambios implementados × 100.',
      'Incidentes atribuibles a cambios en los 90 días posteriores.',
    ],
    acceptableEvidence: [
      'Cambio de WMS con plan: pruebas paralelas, migración de lotes/caducidades, capacitación, responsables y verificación de exactitud de inventario posterior.',
      'Apertura de CEDIS foráneo con análisis de recursos, nuevos responsables y actualización del mapa de procesos.',
    ],
    commonGaps: [
      'Cambios implementados sin evaluar consecuencias sobre trazabilidad o inventarios.',
      'Documentos no actualizados tras un cambio de proceso.',
      'Responsabilidades nuevas no comunicadas.',
    ],
    possibleNonconformities: [
      'Cambio mayor (sistema, ubicación, proceso) realizado sin ninguna planificación demostrable.',
      'Pérdida de trazabilidad de lotes a consecuencia de un cambio no planificado.',
    ],
    suggestedEvidence: [
      'Procedimiento de gestión del cambio.',
      'Solicitud de cambio aprobada.',
      'Análisis de riesgos del cambio.',
      'Plan de proyecto.',
      'Lista de verificación de arranque.',
      'Registros de capacitación.',
      'Organigrama actualizado.',
    ],
    auditQuestions: [
      '¿Cuál ha sido el cambio más importante en el SGC en el último año y cómo lo planificaron?',
      '¿Qué consecuencias analizaron antes de implementarlo?',
      '¿Cómo aseguraron que no se perdiera información de lotes o caducidades?',
      '¿Qué responsabilidades se reasignaron y cómo se comunicaron?',
      'Muéstreme los documentos que se actualizaron por ese cambio.',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Tecnologías de información',
      'Recursos humanos',
      'Almacenamiento',
      'Inventarios',
    ],
    critical: false,
  },
];
