/**
 * ISO 9001:2015 — Capítulo 9 «Evaluación del desempeño» (requisitos).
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

export const CHAPTER_9_REQUIREMENTS: readonly RequirementDefinition[] = [
  {
    logicalId: 'iso9001-2015-9-1-1',
    sectionLogicalId: 'iso9001-2015-sec-9',
    code: '9.1.1',
    title: 'Generalidades',
    position: 54,
    summary:
      'Definir qué, cómo, cuándo medir y cuándo analizar; evaluar el desempeño y la eficacia del SGC y conservar evidencia de resultados.',
    requirementText:
      'La organización determina qué necesita seguimiento y medición, los métodos que aseguran resultados válidos, cuándo se realizan el seguimiento y la medición y cuándo se analizan y evalúan los resultados. Además evalúa el desempeño y la eficacia del SGC y conserva información documentada como evidencia de los resultados.',
    documentedInformation:
      'Conservar: información documentada como evidencia de los resultados del seguimiento, la medición, el análisis y la evaluación.',
    expectedEvidence:
      'Matriz de indicadores por proceso (compras, recepción, almacén, surtido, entrega) con fórmula, meta, frecuencia y responsable definidos.\nTableros mensuales con resultados reales de nivel de servicio, exactitud de inventario y entregas a tiempo comparados contra meta.\nMinutas de reuniones de desempeño donde se analizan resultados y se acuerdan acciones con responsables y fechas.\nReglas documentadas de extracción de datos del ERP/WMS que aseguran la validez de las cifras reportadas.\nRegistros históricos de al menos 12 meses que permiten ver tendencias de cada indicador.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: incluir entre los parámetros medidos el registro de temperaturas en recepción, almacén y transporte refrigerado, así como el porcentaje de producto próximo a caducar.',
    documents: [
      'Procedimiento de seguimiento, medición y análisis de desempeño.',
      'Matriz o ficha técnica de indicadores por proceso.',
      'Calendario de revisión de indicadores.',
      'Instructivo de cálculo y fuente de datos de cada KPI.',
    ],
    records: [
      'Tableros de indicadores mensuales firmados o publicados.',
      'Minutas de revisión de desempeño por proceso.',
      'Reportes del ERP/WMS usados como fuente de datos.',
      'Registros de validación o conciliación de datos (p.ej. inventario físico vs sistema).',
    ],
    interviews: [
      'Gerente de calidad: cómo se definieron los indicadores y cómo se asegura la validez de los datos.',
      'Jefe de almacén: qué mide su proceso, con qué frecuencia y qué hace cuando no se cumple la meta.',
      'Gerente de logística: cómo se calcula la entrega a tiempo y quién la revisa.',
      'Dirección: cómo usa los resultados para evaluar la eficacia del sistema.',
    ],
    observations: [
      'Tableros de indicadores visibles en almacén o áreas operativas y su nivel de actualización.',
      'Captura en tiempo real de datos (escaneo de recepción, surtido, evidencias de entrega) que alimentan los KPI.',
      'Que el personal conozca las metas de su área y el resultado del último periodo.',
    ],
    indicators: [
      'Cumplimiento de indicadores (%) = indicadores en meta / indicadores totales x 100.',
      'Oportunidad de reporte (%) = tableros publicados en fecha / tableros programados x 100.',
      'Exactitud de inventario (%) = ubicaciones sin diferencia / ubicaciones contadas x 100.',
    ],
    acceptableEvidence: [
      'Matriz de KPI con fórmula, fuente ERP, frecuencia mensual y responsable, con 12 meses de resultados y minutas de análisis.',
      'Tablero de OTIF por transportista revisado cada mes con acciones cuando cae bajo 95%.',
      'Conciliación mensual de datos de devoluciones entre ERP y bitácora de atención a clientes antes de reportarlos.',
    ],
    commonGaps: [
      'Indicadores definidos sin fórmula ni fuente de datos, lo que impide reproducir el resultado.',
      'Se mide pero no se analiza: tableros sin conclusiones ni acciones.',
      'Procesos clave como importación o devoluciones sin ningún indicador.',
      'Datos capturados manualmente en Excel sin control de versiones ni verificación.',
    ],
    possibleNonconformities: [
      'No existen registros que evidencien los resultados del seguimiento y la medición de los procesos.',
      'La organización no ha determinado qué debe medir ni con qué métodos y frecuencia.',
      'No hay evidencia de que se evalúe el desempeño y la eficacia del sistema de gestión de la calidad.',
    ],
    suggestedEvidence: [
      'Matriz de indicadores por proceso.',
      'Fichas técnicas de KPI.',
      'Tableros mensuales de desempeño.',
      'Minutas de reuniones de resultados.',
      'Reportes del ERP/WMS.',
      'Calendario de medición y análisis.',
      'Conciliaciones de datos inventario físico vs sistema.',
      'Informe trimestral de desempeño del SGC.',
    ],
    auditQuestions: [
      '¿Cómo decidieron qué indicadores medir en cada proceso y quién los aprobó?',
      'Muéstreme la fórmula y la fuente de datos del indicador de entregas a tiempo; ¿cómo aseguran que el dato es confiable?',
      '¿Con qué frecuencia se mide y cuándo se analiza cada indicador? Enséñeme el último análisis.',
      '¿Qué acción tomaron la última vez que un indicador quedó fuera de meta y cómo verificaron su resultado?',
      'Durante el recorrido: ¿qué mide esta área y cuál fue su resultado el mes pasado?',
      '¿Cómo concluye la dirección que el sistema de gestión de la calidad es eficaz?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Recepción de mercancías',
      'Almacenamiento',
      'Inventarios',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
      'Entrega',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-9-1-2',
    sectionLogicalId: 'iso9001-2015-sec-9',
    code: '9.1.2',
    title: 'Satisfacción del cliente',
    position: 55,
    summary:
      'Dar seguimiento a la percepción del cliente sobre el cumplimiento de sus necesidades y expectativas, con métodos definidos para obtener y revisar esa información.',
    requirementText:
      'La organización da seguimiento a la percepción de los clientes sobre el grado en que se cumplen sus necesidades y expectativas, y define los métodos para obtener, dar seguimiento y revisar esa información, por ejemplo encuestas, retroalimentación sobre productos entregados, reuniones con clientes, análisis de mercado, felicitaciones, reclamaciones o reportes de distribuidores.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Método definido para medir satisfacción (encuesta periódica, NPS, visitas a cuentas clave) con frecuencia y responsable.\nResultados tabulados de encuestas o entrevistas a clientes de al menos el último periodo.\nAnálisis de quejas, devoluciones, notas de crédito y felicitaciones como fuente de percepción del cliente.\nEvidencia de que los resultados se revisan y generan acciones (minutas, planes de acción).\nSeguimiento de scorecards o evaluaciones que envían clientes de autoservicio o cadenas.',
    documents: [
      'Procedimiento de medición de satisfacción del cliente.',
      'Formato o cuestionario de encuesta.',
      'Plan anual de visitas a clientes clave.',
      'Procedimiento de atención a quejas.',
    ],
    records: [
      'Resultados de encuestas y su análisis.',
      'Scorecards de clientes (cadenas, distribuidores).',
      'Bitácora de quejas y felicitaciones.',
      'Minutas de reuniones con clientes.',
    ],
    interviews: [
      'Gerente comercial: qué métodos usa para conocer la percepción del cliente y cuáles fueron los últimos resultados.',
      'Atención a clientes: cómo se registran quejas y felicitaciones y cómo se reportan.',
      'Dirección: qué decisiones se tomaron a partir de la satisfacción del cliente.',
    ],
    observations: [
      'Registro de quejas en el CRM o sistema de tickets y su clasificación.',
      'Captura de comentarios del cliente en evidencias de entrega o incidencias de ruta.',
      'Publicación de resultados de satisfacción al personal comercial y logístico.',
    ],
    indicators: [
      'Índice de satisfacción (%) = calificaciones favorables / respuestas totales x 100.',
      'Quejas por cada 1,000 pedidos entregados.',
      'NPS = % promotores - % detractores.',
      'Calificación promedio en scorecards de clientes clave.',
    ],
    acceptableEvidence: [
      'Encuesta semestral a clientes con tasa de respuesta, resultados por atributo (tiempo de entrega, estado del producto, facturación) y plan de acción.',
      'Scorecard mensual de una cadena de autoservicio analizado junto con quejas y notas de crédito.',
      'Minuta de visita a distribuidor con comentarios sobre caducidades cortas y acción acordada.',
    ],
    commonGaps: [
      'Solo se usan quejas como indicador, sin medir activamente la percepción del cliente.',
      'Encuestas con muestra no representativa o tasa de respuesta muy baja sin análisis de sesgo.',
      'Resultados de satisfacción que no se revisan ni se comunican a los procesos involucrados.',
    ],
    possibleNonconformities: [
      'La organización no realiza ningún seguimiento de la percepción de los clientes.',
      'No se han determinado métodos para obtener y revisar la información de satisfacción del cliente.',
    ],
    suggestedEvidence: [
      'Cuestionario de satisfacción del cliente.',
      'Resultados tabulados de encuesta.',
      'Scorecards de clientes.',
      'Registro de quejas y felicitaciones en CRM.',
      'Minutas de visitas a clientes.',
      'Análisis de notas de crédito por causa.',
      'Plan de acción derivado de satisfacción.',
    ],
    auditQuestions: [
      '¿Qué métodos usan para saber si sus clientes están satisfechos y con qué frecuencia los aplican?',
      'Muéstreme los resultados de la última medición de satisfacción y su análisis.',
      '¿Cómo integran quejas, devoluciones y notas de crédito en la evaluación de satisfacción?',
      '¿Qué acciones concretas surgieron de los resultados y cómo verificaron su efecto?',
      'Al personal de atención a clientes: ¿qué hace cuando un cliente expresa inconformidad por teléfono?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Comercialización y ventas',
      'Atención a clientes',
      'Entrega',
      'Devoluciones',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-9-1-3',
    sectionLogicalId: 'iso9001-2015-sec-9',
    code: '9.1.3',
    title: 'Análisis y evaluación',
    position: 56,
    summary:
      'Analizar y evaluar los datos del seguimiento y medición para valorar conformidad, satisfacción, desempeño y eficacia del SGC, planificación, acciones de riesgo, proveedores y necesidades de mejora.',
    requirementText:
      'La organización analiza y evalúa los datos e información pertinentes del seguimiento y la medición, y usa los resultados para evaluar la conformidad de productos y servicios, la satisfacción del cliente, el desempeño y la eficacia del SGC, la eficacia de lo planificado, la eficacia de las acciones para abordar riesgos y oportunidades, el desempeño de los proveedores externos y la necesidad de mejoras; los métodos pueden incluir técnicas estadísticas.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Informe periódico de análisis que cubre conformidad de producto, satisfacción, desempeño del SGC, planificación, riesgos, proveedores y mejoras.\nUso de herramientas como Pareto de causas de devolución o gráficos de tendencia de entregas a tiempo.\nEvaluación de proveedores y agentes aduanales basada en datos de recepción, rechazos y tiempos de despacho.\nEvaluación documentada de la eficacia de las acciones de la matriz de riesgos.\nConclusiones del análisis trasladadas a la revisión por la dirección y a proyectos de mejora.',
    documents: [
      'Procedimiento de análisis de datos.',
      'Formato de informe de desempeño del SGC.',
      'Procedimiento de evaluación de proveedores.',
      'Matriz de riesgos y oportunidades.',
    ],
    records: [
      'Informes de análisis mensual o trimestral.',
      'Gráficos de Pareto y tendencias.',
      'Evaluaciones de desempeño de proveedores y transportistas.',
      'Seguimiento de acciones de riesgos con evaluación de eficacia.',
    ],
    interviews: [
      'Gerente de calidad: cómo se analizan los datos y qué conclusiones se obtuvieron en el último periodo.',
      'Compras/importación: cómo se evalúa el desempeño de proveedores extranjeros y agentes aduanales.',
      'Dirección: cómo usa el análisis para decidir mejoras y recursos.',
    ],
    observations: [
      'Uso de reportes del ERP/WMS para análisis de rechazos en recepción, mermas y caducados.',
      'Tableros con tendencias y no solo cifras puntuales.',
      'Evidencia en piso de acciones originadas por el análisis (cambios de ubicación, ajustes de rutas).',
    ],
    indicators: [
      'Rechazos en recepción (%) = lotes rechazados / lotes recibidos x 100.',
      'Calificación promedio de proveedores (puntos) por periodo.',
      'Merma por caducidad (%) = valor caducado / valor de inventario promedio x 100.',
      'Acciones de riesgo eficaces (%) = acciones eficaces / acciones evaluadas x 100.',
    ],
    acceptableEvidence: [
      'Informe trimestral con apartados a) a g), gráficos de tendencia y conclusiones firmadas por calidad.',
      'Pareto de causas de devolución que llevó a cambiar el embalaje de un SKU frágil.',
      'Evaluación semestral de proveedores extranjeros con base en certificados de análisis, rechazos y puntualidad de embarque.',
    ],
    commonGaps: [
      'El análisis omite alguno de los elementos a) a g), por ejemplo no evalúa la eficacia de acciones de riesgo.',
      'Se presentan datos sin interpretación ni conclusiones.',
      'Evaluación de proveedores basada en percepción y no en datos.',
    ],
    possibleNonconformities: [
      'No hay evidencia de análisis y evaluación de los datos del seguimiento y medición.',
      'No se evalúa el desempeño de los proveedores externos.',
      'Los resultados del análisis no se usan para evaluar la necesidad de mejoras al SGC.',
    ],
    suggestedEvidence: [
      'Informe de desempeño del SGC.',
      'Gráficos de Pareto de quejas y devoluciones.',
      'Tendencias de indicadores.',
      'Evaluación de proveedores y transportistas.',
      'Análisis de merma y caducados.',
      'Seguimiento de matriz de riesgos.',
      'Análisis de cumplimiento de objetivos de calidad.',
    ],
    auditQuestions: [
      'Muéstreme el último análisis de desempeño; ¿dónde se evalúa la conformidad de productos y la satisfacción del cliente?',
      '¿Cómo determinan si las acciones tomadas sobre riesgos fueron eficaces?',
      '¿Qué datos usan para evaluar a proveedores extranjeros, agentes aduanales y transportistas?',
      '¿Qué técnicas de análisis aplican y quién las interpreta?',
      '¿Qué mejora surgió del último análisis y cómo se dio seguimiento?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Importación',
      'Compras',
      'Inspección y liberación',
      'Inventarios',
      'Devoluciones',
      'Atención a clientes',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-9-2-1',
    sectionLogicalId: 'iso9001-2015-sec-9',
    code: '9.2.1',
    title: 'Propósito y frecuencia de la auditoría interna',
    position: 57,
    summary:
      'Realizar auditorías internas a intervalos planificados para verificar que el SGC es conforme (con lo propio y con ISO 9001) y está implementado y mantenido eficazmente.',
    requirementText:
      'La organización realiza auditorías internas a intervalos planificados para determinar si el SGC es conforme con los requisitos que ella misma estableció y con los de ISO 9001, y si está implementado y mantenido de manera eficaz.',
    documentedInformation:
      'No exige información documentada específica en este subnumeral; la evidencia del programa y resultados se conserva según 9.2.2 f).',
    expectedEvidence:
      'Programa anual de auditorías que cubre todos los procesos y requisitos de la norma en el ciclo.\nInformes de auditoría que concluyen sobre conformidad con requisitos propios, con ISO 9001 y sobre eficacia.\nAuditorías ejecutadas en las fechas planificadas o reprogramaciones justificadas.\nListas de verificación que incluyen tanto procedimientos internos como cláusulas de la norma.',
    documents: [
      'Procedimiento de auditoría interna.',
      'Programa anual de auditorías.',
      'Listas de verificación por proceso.',
    ],
    records: ['Planes de auditoría.', 'Informes de auditoría interna.', 'Registros de hallazgos.'],
    interviews: [
      'Responsable del SGC: cómo se asegura que cada proceso y requisito se audita en el ciclo.',
      'Auditores internos: cómo verifican la eficacia además de la conformidad documental.',
    ],
    observations: [
      'Que los auditados conozcan los resultados de la última auditoría de su área.',
      'Que las auditorías se realicen en piso (andén, almacén, surtido) y no solo en oficina.',
    ],
    indicators: [
      'Cumplimiento del programa (%) = auditorías realizadas / auditorías programadas x 100.',
      'Cobertura de procesos (%) = procesos auditados en el ciclo / procesos del SGC x 100.',
    ],
    acceptableEvidence: [
      'Programa anual con 17 procesos distribuidos en el año, con auditorías realizadas y sus informes.',
      'Informe de auditoría del proceso de recepción que concluye sobre eficacia con base en muestreo de recepciones reales.',
    ],
    commonGaps: [
      'Auditorías centradas solo en revisar documentos sin evaluar eficacia.',
      'Procesos como importación o devoluciones que no se auditan en el ciclo.',
      'Intervalos no definidos o auditorías realizadas solo antes de la certificación.',
    ],
    possibleNonconformities: [
      'No se han realizado auditorías internas en el periodo planificado.',
      'Las auditorías no evalúan la conformidad con los requisitos de ISO 9001.',
    ],
    suggestedEvidence: [
      'Procedimiento de auditoría interna.',
      'Programa anual de auditorías.',
      'Planes de auditoría.',
      'Listas de verificación.',
      'Informes de auditoría.',
      'Matriz de cobertura proceso vs cláusula.',
    ],
    auditQuestions: [
      '¿Cómo definieron la frecuencia de las auditorías internas?',
      'Muéstreme el programa y cómo asegura que todos los procesos y requisitos se cubren.',
      '¿Cómo concluye el auditor sobre la eficacia de un proceso? Deme un ejemplo.',
      'Al jefe de almacén: ¿cuándo fue auditado su proceso y qué se encontró?',
    ],
    relatedProcesses: ['Sistema de gestión de calidad', 'Dirección'],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-9-2-2',
    sectionLogicalId: 'iso9001-2015-sec-9',
    code: '9.2.2',
    title: 'Programa y ejecución de auditorías internas',
    position: 58,
    summary:
      'Gestionar el programa de auditorías (frecuencia, métodos, responsabilidades, reporte), definir criterios y alcance, asegurar objetividad, informar resultados, actuar sin demora y documentar.',
    requirementText:
      'La organización planifica, establece, implementa y mantiene uno o varios programas de auditoría que definen frecuencia, métodos, responsabilidades, requisitos de planificación y forma de informar, considerando la importancia de los procesos, los cambios y los resultados de auditorías previas; define los criterios y el alcance de cada auditoría; selecciona auditores que garanticen objetividad e imparcialidad; asegura que los resultados se informen a la dirección pertinente; realiza las correcciones y acciones correctivas sin demoras injustificadas; y conserva información documentada del programa y sus resultados. La ISO 19011 puede servir de orientación.',
    documentedInformation:
      'Conservar: información documentada como evidencia de la implementación del programa de auditoría y de los resultados de las auditorías.',
    expectedEvidence:
      'Programa de auditoría que justifica la frecuencia por importancia de procesos, cambios y resultados previos.\nPlanes de auditoría con criterios y alcance definidos para cada auditoría.\nMatriz de auditores con competencia y asignaciones que evitan auditar el propio trabajo.\nInformes distribuidos a los responsables de proceso y a la dirección con acuse.\nSeguimiento de hallazgos con correcciones y acciones correctivas cerradas en plazos definidos.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: coordinar el programa de auditorías de calidad con las auditorías de buenas prácticas sanitarias para evitar duplicar visitas, manteniendo informes y criterios separados.',
    documents: [
      'Procedimiento de auditoría interna.',
      'Programa de auditoría anual.',
      'Perfil y matriz de competencia de auditores internos.',
      'Formato de plan e informe de auditoría.',
    ],
    records: [
      'Planes de auditoría con criterios y alcance.',
      'Informes de auditoría y listas de distribución.',
      'Registros de calificación de auditores (cursos, auditorías acompañadas).',
      'Seguimiento de acciones correctivas derivadas de auditoría.',
    ],
    interviews: [
      'Responsable del SGC: cómo se construyó el programa y qué cambios lo modificaron.',
      'Auditor interno: cómo se preparó, qué criterios usó y cómo aseguró su imparcialidad.',
      'Responsable de proceso auditado: qué hizo con los hallazgos y en qué plazo.',
      'Dirección: cómo recibe y usa los resultados de auditoría.',
    ],
    observations: [
      'Ejecución de una auditoría o evidencia de muestreo en piso (recepción, surtido, embarque).',
      'Hallazgos cerrados verificados en el lugar (p.ej. ubicación corregida, etiqueta actualizada).',
    ],
    indicators: [
      'Hallazgos cerrados en plazo (%) = hallazgos cerrados a tiempo / hallazgos totales x 100.',
      'Días promedio de cierre de hallazgos de auditoría.',
      'Hallazgos recurrentes (%) = hallazgos repetidos / hallazgos totales x 100.',
    ],
    acceptableEvidence: [
      'Programa que aumentó la frecuencia de auditoría en importación tras un cambio de agente aduanal.',
      'Informe con criterios (procedimiento de recepción e ISO 9001 8.6), alcance, hallazgos y distribución a dirección.',
      'Auditor de compras auditando almacén y viceversa, con constancia de curso de ISO 19011.',
    ],
    commonGaps: [
      'Programa que no considera resultados de auditorías previas ni cambios en la organización.',
      'Hallazgos abiertos por meses sin justificación.',
      'Auditores sin evidencia de competencia.',
      'Informes que no llegan a la dirección o no se discuten.',
    ],
    possibleNonconformities: [
      'Auditores que auditan su propio trabajo, sin garantía de imparcialidad.',
      'No se conserva evidencia de la implementación del programa ni de los resultados de auditoría.',
      'No se toman acciones correctivas sobre hallazgos de auditoría sin justificación.',
    ],
    suggestedEvidence: [
      'Programa anual de auditoría.',
      'Planes de auditoría.',
      'Listas de verificación.',
      'Informes de auditoría interna.',
      'Matriz de competencia de auditores.',
      'Constancias de capacitación en ISO 9001/ISO 19011.',
      'Bitácora de seguimiento de hallazgos.',
      'Acuse de distribución de informes.',
    ],
    auditQuestions: [
      '¿Qué criterios usaron para definir la frecuencia de auditoría de cada proceso?',
      'Muéstreme el plan de la última auditoría: ¿cuáles fueron los criterios y el alcance?',
      '¿Cómo seleccionan a los auditores y cómo garantizan su imparcialidad?',
      '¿A quién se reportaron los resultados y qué decisiones se tomaron?',
      'Elija un hallazgo de la auditoría anterior: ¿qué acción se tomó y en qué plazo?',
      'En piso: ¿se corrigió lo encontrado en la última auditoría de esta área?',
    ],
    relatedProcesses: ['Sistema de gestión de calidad', 'Dirección', 'Recursos humanos'],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-9-3-1',
    sectionLogicalId: 'iso9001-2015-sec-9',
    code: '9.3.1',
    title: 'Generalidades',
    position: 59,
    summary:
      'La alta dirección revisa el SGC a intervalos planificados para asegurar su conveniencia, adecuación, eficacia y alineación con la estrategia.',
    requirementText:
      'La alta dirección revisa el SGC a intervalos planificados para asegurar que siga siendo conveniente, adecuado y eficaz y que esté alineado con la dirección estratégica de la organización.',
    documentedInformation:
      'No exige información documentada específica en este subnumeral; la evidencia de los resultados se conserva según 9.3.3.',
    expectedEvidence:
      'Calendario de revisiones por la dirección con fechas cumplidas.\nMinutas de revisión con participación y firma de la alta dirección.\nConclusiones explícitas sobre conveniencia, adecuación, eficacia y alineación estratégica del SGC.\nVínculo entre la revisión y el plan estratégico o presupuesto anual.',
    documents: [
      'Procedimiento de revisión por la dirección.',
      'Calendario anual de revisiones.',
      'Plan estratégico o de negocio.',
    ],
    records: [
      'Minutas o actas de revisión por la dirección.',
      'Listas de asistencia.',
      'Presentaciones utilizadas en la revisión.',
    ],
    interviews: [
      'Director general: cómo concluye que el SGC es eficaz y está alineado con la estrategia.',
      'Responsable del SGC: cómo prepara y documenta la revisión.',
    ],
    observations: [
      'Que los acuerdos de la revisión se reflejen en proyectos visibles en operación.',
      'Participación real de la alta dirección y no delegación total a calidad.',
    ],
    indicators: [
      'Cumplimiento de revisiones (%) = revisiones realizadas / revisiones programadas x 100.',
      'Acuerdos cumplidos (%) = acuerdos cerrados / acuerdos de la revisión x 100.',
    ],
    acceptableEvidence: [
      'Acta semestral firmada por el director general con conclusión sobre eficacia y alineación con la expansión de canales de venta.',
      'Presentación de revisión con datos y minuta que registra la conclusión de la dirección.',
    ],
    commonGaps: [
      'Revisión realizada solo una vez antes de la auditoría de certificación sin intervalo definido.',
      'Minuta sin conclusión sobre conveniencia, adecuación y eficacia.',
      'Alta dirección ausente o representada solo por calidad.',
    ],
    possibleNonconformities: [
      'La alta dirección no ha realizado la revisión del SGC en el intervalo planificado.',
      'No hay evidencia de participación de la alta dirección en la revisión.',
    ],
    suggestedEvidence: [
      'Procedimiento de revisión por la dirección.',
      'Calendario de revisiones.',
      'Acta de revisión firmada.',
      'Presentación de resultados.',
      'Lista de asistencia.',
      'Plan estratégico vigente.',
    ],
    auditQuestions: [
      '¿Con qué frecuencia revisa la dirección el sistema y cómo se definió ese intervalo?',
      '¿Cuál fue la conclusión de la última revisión sobre la eficacia del sistema?',
      '¿Cómo se asegura que el SGC apoya la estrategia del negocio, por ejemplo nuevas líneas de importación?',
      'Muéstreme el acta de la última revisión y quiénes participaron.',
    ],
    relatedProcesses: ['Dirección', 'Sistema de gestión de calidad'],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-9-3-2',
    sectionLogicalId: 'iso9001-2015-sec-9',
    code: '9.3.2',
    title: 'Entradas de la revisión por la dirección',
    position: 60,
    summary:
      'Planificar la revisión por la dirección considerando acciones previas, cambios de contexto, desempeño y tendencias, adecuación de recursos, acciones de riesgo y oportunidades de mejora.',
    requirementText:
      'La revisión por la dirección se planifica y realiza considerando el estado de las acciones de revisiones previas; los cambios en las cuestiones externas e internas pertinentes; la información sobre el desempeño y la eficacia del SGC, incluidas las tendencias de satisfacción del cliente y retroalimentación de partes interesadas, logro de objetivos, desempeño de procesos y conformidad de productos, no conformidades y acciones correctivas, resultados de seguimiento y medición, resultados de auditorías y desempeño de proveedores externos; la adecuación de los recursos; la eficacia de las acciones ante riesgos y oportunidades; y las oportunidades de mejora.',
    documentedInformation:
      'No exige información documentada específica para las entradas; la evidencia de resultados se conserva según 9.3.3. Se recomienda que el acta muestre cada entrada.',
    expectedEvidence:
      'Agenda o presentación de la revisión que cubre todas las entradas a) a f) y los siete puntos del inciso c).\nDatos con tendencias (no solo del último mes) de satisfacción, objetivos, procesos, NC, auditorías y proveedores.\nSeguimiento del estado de acuerdos de la revisión anterior.\nAnálisis de cambios de contexto (aranceles, tipo de cambio, nuevos clientes, regulación de etiquetado).',
    documents: [
      'Procedimiento de revisión por la dirección con lista de entradas obligatorias.',
      'Formato de agenda o plantilla de presentación.',
      'Análisis de contexto (FODA/PESTEL).',
      'Matriz de riesgos y oportunidades.',
    ],
    records: [
      'Presentación de la revisión con datos de entrada.',
      'Seguimiento de acuerdos anteriores.',
      'Informes de auditoría y de satisfacción usados como entrada.',
    ],
    interviews: [
      'Responsable del SGC: de dónde obtiene cada entrada y cómo prepara las tendencias.',
      'Dirección: cómo evalúa la adecuación de recursos y los cambios de contexto.',
      'Gerente de compras/importación: qué información de proveedores aporta a la revisión.',
    ],
    observations: [
      'Congruencia entre los datos presentados en la revisión y los tableros operativos.',
      'Que los cambios de contexto mencionados se reflejen en la operación actual.',
    ],
    indicators: [
      'Entradas cubiertas (%) = entradas presentadas / entradas requeridas x 100.',
      'Acuerdos previos cerrados (%) = acuerdos cerrados / acuerdos de la revisión anterior x 100.',
    ],
    acceptableEvidence: [
      'Presentación con una sección por cada entrada, gráficos de 12 meses y semáforo de objetivos de calidad.',
      'Acta que incluye el impacto del cambio de agente aduanal en tiempos de despacho y la evaluación de transportistas.',
    ],
    commonGaps: [
      'Entradas presentadas sin tendencias, solo con el resultado del último periodo.',
      'Omisión de la eficacia de acciones sobre riesgos u oportunidades.',
      'Adecuación de recursos tratada de forma genérica sin datos.',
    ],
    possibleNonconformities: [
      'La revisión no considera una o varias entradas obligatorias, como resultados de auditoría o desempeño de proveedores.',
      'No se revisa el estado de las acciones de revisiones anteriores.',
    ],
    suggestedEvidence: [
      'Agenda de revisión por la dirección.',
      'Presentación con datos de entrada.',
      'Tendencias de indicadores y objetivos.',
      'Resumen de quejas y satisfacción.',
      'Resumen de NC y acciones correctivas.',
      'Resultados de auditorías internas y externas.',
      'Evaluación de proveedores.',
      'Análisis de contexto actualizado.',
      'Seguimiento de acuerdos anteriores.',
    ],
    auditQuestions: [
      'Muéstreme dónde se analizaron en la última revisión los resultados de auditoría y el desempeño de proveedores.',
      '¿Qué tendencias de satisfacción del cliente se presentaron y qué concluyeron?',
      '¿Qué cambios internos o externos se discutieron y cómo afectan al sistema?',
      '¿Cómo se evaluó si los recursos son adecuados, por ejemplo capacidad de almacén o flota?',
      '¿Cuál es el estado de los acuerdos de la revisión anterior?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Compras',
      'Importación',
      'Atención a clientes',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-9-3-3',
    sectionLogicalId: 'iso9001-2015-sec-9',
    code: '9.3.3',
    title: 'Salidas de la revisión por la dirección',
    position: 61,
    summary:
      'Las salidas de la revisión incluyen decisiones sobre mejora, cambios al SGC y recursos; conservar evidencia documentada.',
    requirementText:
      'Las salidas de la revisión por la dirección incluyen las decisiones y acciones relacionadas con las oportunidades de mejora, cualquier necesidad de cambio en el SGC y las necesidades de recursos, y la organización conserva información documentada como evidencia de sus resultados.',
    documentedInformation:
      'Conservar: información documentada como evidencia de los resultados de las revisiones por la dirección.',
    expectedEvidence:
      'Acta con decisiones y acciones concretas sobre mejoras, cambios al SGC y recursos, con responsable y fecha.\nPlan de acción derivado de la revisión con seguimiento de avance.\nEvidencia de asignación de recursos acordados (presupuesto aprobado, contratación, equipo adquirido).\nCambios al SGC implementados según lo decidido (procesos, objetivos, documentos).',
    documents: [
      'Formato de acta de revisión por la dirección.',
      'Plan de acción o bitácora de acuerdos.',
      'Presupuesto o autorización de inversión.',
    ],
    records: [
      'Acta de revisión firmada.',
      'Seguimiento de acuerdos con estatus.',
      'Órdenes de compra o autorizaciones de recursos derivadas.',
    ],
    interviews: [
      'Director general: qué decisiones tomó en la última revisión y cómo da seguimiento.',
      'Responsables de acuerdos: avance de las acciones asignadas.',
      'Finanzas o administración: cómo se liberaron los recursos acordados.',
    ],
    observations: [
      'Recursos implementados en operación (p.ej. nuevo equipo de refrigeración, montacargas, personal de surtido).',
      'Cambios en procesos o documentos derivados de la revisión en uso.',
    ],
    indicators: [
      'Acuerdos cumplidos en plazo (%) = acuerdos cerrados a tiempo / acuerdos totales x 100.',
      'Mejoras implementadas derivadas de la revisión (número por periodo).',
    ],
    acceptableEvidence: [
      'Acta con acuerdo de implementar escaneo de lote en surtido, responsable TI, fecha y presupuesto, con evidencia de implementación.',
      'Decisión de actualizar el objetivo de entregas a tiempo y modificar el procedimiento de ruteo.',
    ],
    commonGaps: [
      'Acta con acuerdos vagos sin responsable ni fecha.',
      'Necesidades de recursos detectadas pero sin decisión registrada.',
      'Acuerdos sin seguimiento entre revisiones.',
    ],
    possibleNonconformities: [
      'No se conserva información documentada de los resultados de la revisión por la dirección.',
      'Las salidas no incluyen decisiones sobre mejoras, cambios al SGC o recursos.',
    ],
    suggestedEvidence: [
      'Acta de revisión por la dirección.',
      'Plan de acción de acuerdos.',
      'Bitácora de seguimiento de acuerdos.',
      'Autorizaciones de presupuesto.',
      'Documentos actualizados por decisiones de la revisión.',
      'Comunicado al personal de resultados de la revisión.',
    ],
    auditQuestions: [
      '¿Qué decisiones sobre mejora se tomaron en la última revisión?',
      '¿Se identificó alguna necesidad de cambio en el sistema? ¿Cómo se implementó?',
      '¿Qué recursos se aprobaron y dónde puedo verlos en operación?',
      'Muéstreme el seguimiento de los acuerdos: ¿cuántos están cerrados y cuáles vencidos?',
      '¿Cómo se comunicaron los resultados de la revisión al personal?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Mantenimiento e infraestructura',
      'Recursos humanos',
    ],
    critical: false,
  },
];
