/**
 * ISO 9001:2015 — Capítulo 4 «Contexto de la organización» (requisitos).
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

export const CHAPTER_4_REQUIREMENTS: readonly RequirementDefinition[] = [
  {
    logicalId: 'iso9001-2015-4-1',
    sectionLogicalId: 'iso9001-2015-sec-4',
    code: '4.1',
    title: 'Comprensión de la organización y de su contexto',
    position: 1,
    summary:
      'Determinar y revisar periódicamente las cuestiones externas e internas —incluido el cambio climático— que afectan la capacidad del SGC de lograr sus resultados.',
    requirementText:
      'La organización determina las cuestiones internas y externas relevantes para su propósito y dirección estratégica que inciden en los resultados previstos del SGC, valora de forma expresa si el cambio climático es una de ellas (Enmienda 1:2024) y da seguimiento y revisa esa información de manera periódica. Tales cuestiones pueden ser favorables o adversas y abarcar entornos legales, tecnológicos, de mercado, culturales, sociales y económicos, así como la cultura, el conocimiento y el desempeño internos.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Análisis de contexto (FODA, PESTEL o equivalente) con cuestiones de importación, tipo de cambio, aranceles, logística y competencia.\nRegistro explícito de la decisión sobre si el cambio climático es pertinente, con su justificación (Enmienda 1:2024).\nRevisiones del contexto fechadas y vinculadas a la revisión por la dirección.\nCuestiones del contexto trasladadas a riesgos y oportunidades en la matriz de 6.1.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: incluir en el contexto la dependencia de cadena de frío y la vulnerabilidad de proveedores agrícolas a eventos climáticos para anticipar desabasto o variaciones de calidad.',
    documents: [
      'Análisis FODA/PESTEL del negocio de importación y distribución de alimentos.',
      'Plan estratégico o de negocio vigente.',
      'Procedimiento de planeación estratégica y revisión de contexto.',
    ],
    records: [
      'Minutas de revisión por la dirección con el punto de cambios en cuestiones externas e internas.',
      'Bitácora de seguimiento de cuestiones (cambios regulatorios, aduaneros, de mercado).',
      'Registro de evaluación de pertinencia del cambio climático.',
    ],
    interviews: [
      'Dirección general: qué cuestiones afectan la estrategia y cómo se actualizan.',
      'Gerente de importación: impacto de cambios aduaneros, arancelarios o de proveedores extranjeros.',
      'Gerente de logística: efectos de clima extremo en rutas, cadena de frío y entregas.',
    ],
    observations: [
      'Si las cuestiones identificadas se reflejan en decisiones reales (inventarios de seguridad, proveedores alternos, rutas).',
      'Condiciones del almacén ante calor extremo o lluvias que evidencien análisis de riesgos climáticos.',
    ],
    indicators: [
      'Porcentaje de cuestiones del contexto con riesgo u oportunidad asociado en 6.1 (cuestiones vinculadas / total × 100).',
      'Frecuencia de actualización del análisis de contexto (revisiones por año).',
    ],
    acceptableEvidence: [
      'FODA actualizado este año que incluye variación del tipo de cambio, tiempos de despacho aduanal y cambio climático, revisado en la revisión por la dirección.',
      'Nota firmada por la dirección que concluye que el cambio climático es pertinente por afectar cosechas de proveedores y cadena de frío, con acciones en 6.1.',
    ],
    commonGaps: [
      'Análisis de contexto genérico, copiado de plantilla, sin cuestiones propias de importación y distribución de alimentos.',
      'Contexto elaborado una sola vez sin evidencia de seguimiento ni revisión.',
      'Cuestiones identificadas que no se vinculan con riesgos, objetivos ni decisiones.',
    ],
    possibleNonconformities: [
      'No existe evidencia de que la organización haya determinado sus cuestiones externas e internas.',
      'No se determinó si el cambio climático es una cuestión pertinente (Enmienda 1:2024).',
      'No hay evidencia de seguimiento ni revisión de la información de contexto.',
    ],
    suggestedEvidence: [
      'Matriz FODA o PESTEL del negocio.',
      'Evaluación de pertinencia del cambio climático.',
      'Minuta de revisión por la dirección con análisis de contexto.',
      'Plan estratégico anual.',
      'Bitácora de cambios regulatorios y aduaneros.',
      'Matriz de riesgos y oportunidades vinculada al contexto.',
      'Reporte de tendencias de mercado y competencia.',
    ],
    auditQuestions: [
      '¿Cuáles son las principales cuestiones externas e internas que afectan su capacidad de entregar producto conforme y cómo las determinaron?',
      '¿Cómo decidieron si el cambio climático es pertinente para la organización y dónde consta esa decisión?',
      '¿Con qué frecuencia y en qué foro se revisa la información del contexto? Muéstreme la última revisión.',
      '¿Qué cambio reciente en aduanas, tipo de cambio o proveedores extranjeros detectaron y qué acción tomaron?',
      '¿Cómo se refleja el análisis de contexto en su matriz de riesgos y en sus objetivos de calidad?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Importación',
      'Comercialización y ventas',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-4-2',
    sectionLogicalId: 'iso9001-2015-sec-4',
    code: '4.2',
    title: 'Comprensión de las necesidades y expectativas de las partes interesadas',
    position: 2,
    summary:
      'Identificar las partes interesadas pertinentes al SGC y sus requisitos, y mantenerlos bajo seguimiento y revisión.',
    requirementText:
      'Por su efecto en la capacidad de entregar de forma sostenida productos y servicios conformes, la organización identifica qué partes interesadas son pertinentes para el SGC y cuáles de sus requisitos lo son, y revisa y actualiza esa información. Entre esos requisitos pueden figurar los relacionados con el cambio climático (Enmienda 1:2024).',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Matriz de partes interesadas (clientes, proveedores extranjeros, agentes aduanales, transportistas, autoridades, personal) con sus requisitos.\nRequisitos de clientes clave (cadenas de autoservicio, mayoristas) identificados y vigentes.\nConsideración de requisitos relacionados con el cambio climático de clientes o autoridades (Enmienda 1:2024).\nEvidencia de actualización de la matriz tras cambios de clientes o regulación.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito sanitario (NOM-251 / regulación aplicable): autoridades sanitarias y aduanales son partes interesadas cuyos requisitos regulatorios deben identificarse, aunque su contenido técnico no forma parte de ISO 9001.',
    documents: [
      'Matriz de partes interesadas y requisitos.',
      'Contratos o manuales de proveedor de clientes principales.',
      'Listado de requisitos legales y regulatorios aplicables.',
    ],
    records: [
      'Revisiones periódicas de la matriz de partes interesadas.',
      'Comunicaciones de clientes con nuevos requisitos (etiquetado, entregas, huella de carbono).',
      'Minutas de revisión por la dirección que traten cambios en partes interesadas.',
    ],
    interviews: [
      'Dirección: qué partes interesadas considera pertinentes y por qué.',
      'Gerente comercial: requisitos de clientes clave y cómo se actualizan.',
      'Responsable de importación: requisitos de agentes aduanales y autoridades.',
    ],
    observations: [
      'Si los requisitos de clientes (citas de andén, etiquetado, vida de anaquel mínima) se aplican en surtido y embarque.',
      'Disponibilidad de manuales de clientes en las áreas operativas que los aplican.',
    ],
    indicators: [
      'Porcentaje de clientes clave con requisitos documentados (clientes con requisitos / clientes clave × 100).',
      'Número de incumplimientos a requisitos de partes interesadas por periodo.',
    ],
    acceptableEvidence: [
      'Matriz revisada semestralmente con requisitos de cadenas de autoservicio, agentes aduanales y transportistas, incluida una solicitud de reporte de emisiones de un cliente.',
      'Registro de que un nuevo requisito de vida de anaquel mínima de un cliente se incorporó al procedimiento de surtido.',
    ],
    commonGaps: [
      'Matriz que solo enlista partes interesadas sin sus requisitos pertinentes.',
      'Omisión de partes relevantes como agentes aduanales, transportistas o proveedores extranjeros.',
      'Matriz sin fecha de revisión o desactualizada frente a clientes actuales.',
    ],
    possibleNonconformities: [
      'No se determinaron las partes interesadas pertinentes ni sus requisitos.',
      'No hay evidencia de seguimiento ni revisión de la información de partes interesadas.',
      'Un requisito conocido de un cliente clave no fue identificado y provocó incumplimientos.',
    ],
    suggestedEvidence: [
      'Matriz de partes interesadas y requisitos.',
      'Manuales de proveedor de clientes de autoservicio.',
      'Contratos con agentes aduanales y transportistas.',
      'Listado de requisitos legales aplicables.',
      'Minutas de revisión por la dirección.',
      'Solicitudes de clientes sobre desempeño ambiental o climático.',
      'Encuestas o reuniones con clientes clave.',
    ],
    auditQuestions: [
      '¿Qué partes interesadas considera pertinentes para el SGC y con qué criterio las seleccionaron?',
      '¿Cuáles son los requisitos de su cliente principal y dónde están documentados?',
      '¿Alguna parte interesada les ha planteado requisitos relacionados con el cambio climático? ¿Cómo los atendieron?',
      '¿Cuándo se revisó por última vez la matriz y qué cambió?',
      'Muéstreme cómo un requisito de cliente se aplica en el andén de embarque.',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Comercialización y ventas',
      'Importación',
      'Compras',
      'Atención a clientes',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-4-3',
    sectionLogicalId: 'iso9001-2015-sec-4',
    code: '4.3',
    title: 'Determinación del alcance del sistema de gestión de la calidad',
    position: 3,
    summary:
      'Definir y mantener documentado el alcance del SGC: límites, productos y servicios cubiertos y requisitos no aplicables justificados.',
    requirementText:
      'La organización fija los límites y la aplicabilidad del SGC a partir de las cuestiones de 4.1, los requisitos de las partes interesadas de 4.2 y sus productos y servicios, y aplica todos los requisitos de la norma que resulten aplicables dentro de ese alcance. El alcance se conserva como información documentada e indica los productos y servicios cubiertos, justificando cualquier requisito considerado no aplicable; solo cabe declarar conformidad cuando esas exclusiones no comprometen la capacidad ni la responsabilidad de asegurar productos y servicios conformes y la satisfacción del cliente.',
    documentedInformation:
      'Mantener: alcance del SGC con productos y servicios cubiertos y justificación de requisitos no aplicables.',
    expectedEvidence:
      'Declaración de alcance que describe importación, compra, almacenamiento, comercialización y distribución de productos alimenticios y los sitios cubiertos.\nJustificación documentada de no aplicabilidad (p. ej., 8.3 diseño y desarrollo) coherente con la operación real.\nCoherencia entre el alcance, el certificado solicitado y las actividades observadas.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: si se realiza reetiquetado en español de producto importado, evaluar su inclusión en el alcance porque impacta directamente la conformidad percibida por el cliente.',
    documents: [
      'Manual de calidad o documento de alcance del SGC.',
      'Mapa de procesos.',
      'Listado de sitios, almacenes y centros de distribución incluidos.',
    ],
    records: [
      'Aprobación y control de versiones del documento de alcance.',
      'Revisión por la dirección donde se evalúan cambios al alcance.',
    ],
    interviews: [
      'Dirección: qué actividades, sitios y productos cubre el SGC y por qué.',
      'Responsable del SGC: justificación de requisitos no aplicables y su efecto en la conformidad.',
    ],
    observations: [
      'Si hay actividades en sitio (maquila de reetiquetado, reempaque) no contempladas en el alcance.',
      'Almacenes externos o bodegas que operan con producto pero no aparecen en el alcance.',
    ],
    indicators: [
      'Número de actividades o sitios operativos no incluidos en el alcance detectados en auditorías.',
    ],
    acceptableEvidence: [
      'Alcance: importación, compra, almacenamiento, venta y distribución de alimentos envasados y refrigerados desde el CEDIS de Monterrey, excluyendo 8.3 por no diseñar productos.',
      'Documento de alcance aprobado por la dirección, publicado en el portal interno y con historial de versiones.',
    ],
    commonGaps: [
      'Alcance redactado de forma vaga que no permite identificar productos, servicios ni sitios.',
      'Justificación de no aplicabilidad genérica sin relación con la operación.',
      'Alcance no actualizado tras abrir un nuevo almacén o línea de producto.',
    ],
    possibleNonconformities: [
      'El alcance no está disponible ni se mantiene como información documentada.',
      'Se excluye un requisito que sí afecta la conformidad del producto (p. ej., 8.4 control de proveedores o 7.1.5 recursos de seguimiento).',
      'Actividades que realiza la organización y afectan al cliente (p. ej., reempaque o reetiquetado) no se incluyen ni se justifican.',
    ],
    suggestedEvidence: [
      'Documento de alcance del SGC.',
      'Manual de calidad.',
      'Mapa de procesos e interacciones.',
      'Justificación de requisitos no aplicables.',
      'Listado de sitios y almacenes incluidos.',
      'Catálogo de productos y servicios cubiertos.',
    ],
    auditQuestions: [
      '¿Cuál es el alcance de su SGC y dónde está documentado?',
      '¿Qué requisitos consideran no aplicables y cómo justifican que no afectan la conformidad del producto?',
      '¿Cómo consideraron el contexto y las partes interesadas al definir el alcance?',
      '¿Realizan reetiquetado, reempaque o maquila? ¿Está incluido en el alcance?',
      '¿Cuándo se revisó el alcance por última vez y qué cambios hubo en sitios o productos?',
    ],
    relatedProcesses: ['Dirección', 'Sistema de gestión de calidad'],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-4-4-1',
    sectionLogicalId: 'iso9001-2015-sec-4',
    code: '4.4.1',
    title:
      'Sistema de gestión de la calidad y sus procesos (establecimiento y determinación de procesos)',
    position: 4,
    summary:
      'Establecer el SGC y determinar sus procesos con entradas/salidas, secuencia, criterios, recursos, responsabilidades, riesgos, evaluación y mejora.',
    requirementText:
      'La organización establece, implementa, mantiene y mejora de forma continua el SGC y sus procesos. Para cada proceso determina las entradas requeridas y las salidas esperadas, su secuencia e interacción, los criterios y métodos —incluidos seguimiento, mediciones e indicadores de desempeño— que aseguran su operación y control eficaces, los recursos necesarios y su disponibilidad, las responsabilidades y autoridades, y los riesgos y oportunidades de 6.1; además evalúa los procesos e implementa los cambios y mejoras necesarios para alcanzar los resultados previstos.',
    documentedInformation:
      'No exige información documentada específica en este inciso; ver 4.4.2 para mantener y conservar información de los procesos.',
    expectedEvidence:
      'Mapa de procesos que muestra la secuencia desde importación y compra hasta entrega, devoluciones y atención a clientes.\nFichas de proceso con entradas, salidas, dueño, recursos, indicadores y riesgos.\nIndicadores de proceso con seguimiento periódico y acciones cuando no se alcanzan metas.\nEvidencia de cambios a procesos derivados de su evaluación.',
    documents: [
      'Mapa de procesos e interacciones.',
      'Fichas o caracterizaciones de proceso (SIPOC).',
      'Matriz de responsabilidades por proceso.',
      'Tablero de indicadores de procesos.',
    ],
    records: [
      'Reportes mensuales de indicadores por proceso.',
      'Minutas de revisión de procesos con acuerdos de mejora.',
      'Registros de cambios a procesos.',
    ],
    interviews: [
      'Dueño del proceso de almacén: entradas, salidas, indicadores y cómo actúa ante desviaciones.',
      'Responsable del SGC: cómo se definieron e interrelacionan los procesos.',
      'Gerente de distribución: interacción con surtido, atención a clientes y devoluciones.',
    ],
    observations: [
      'Si la secuencia real (recepción, inspección, almacenamiento, surtido, embarque) coincide con el mapa de procesos.',
      'Uso de indicadores visibles en piso y su actualización.',
      'Disponibilidad de recursos (montacargas, sistema WMS, personal) conforme a lo planificado.',
    ],
    indicators: [
      'Porcentaje de procesos que cumplen su meta (procesos en meta / total de procesos × 100).',
      'Pedidos perfectos: completos, a tiempo y sin daño / pedidos totales × 100.',
      'Exactitud de inventario: registros correctos / ubicaciones contadas × 100.',
    ],
    acceptableEvidence: [
      'Ficha del proceso de surtido con entradas (pedido liberado), salidas (pedido verificado), dueño, indicador de exactitud de surtido y riesgos asociados.',
      'Tablero mensual donde el indicador de entregas a tiempo cayó y se documentó un cambio en el ruteo con resultado verificado.',
    ],
    commonGaps: [
      'Mapa de procesos que omite procesos clave como devoluciones o importación.',
      'Procesos sin dueño asignado o con indicadores sin meta.',
      'Indicadores medidos pero sin análisis ni acciones cuando no se cumplen.',
    ],
    possibleNonconformities: [
      'No se han determinado los procesos del SGC ni sus interacciones.',
      'Un proceso relevante no tiene criterios ni métodos de control ni seguimiento de su desempeño.',
      'No hay evidencia de evaluación ni mejora de los procesos.',
    ],
    suggestedEvidence: [
      'Mapa de procesos.',
      'Caracterizaciones SIPOC por proceso.',
      'Tablero de indicadores de desempeño.',
      'Matriz de responsabilidades (RACI).',
      'Matriz de riesgos por proceso.',
      'Minutas de revisión de procesos.',
      'Registros de cambios y mejoras a procesos.',
      'Plan de recursos por proceso.',
    ],
    auditQuestions: [
      'Muéstreme su mapa de procesos y explique cómo interactúa el almacén con compras y distribución.',
      '¿Cuáles son las entradas, salidas e indicadores del proceso de recepción de mercancías?',
      '¿Quién es el dueño del proceso de devoluciones y qué autoridad tiene?',
      '¿Qué hicieron la última vez que un indicador de proceso no alcanzó su meta?',
      '¿Qué cambio reciente a un proceso implementaron y cómo verificaron su eficacia?',
      '¿Cómo se consideran los riesgos de cada proceso en su operación diaria?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Importación',
      'Compras',
      'Recepción de mercancías',
      'Inspección y liberación',
      'Almacenamiento',
      'Inventarios',
      'Comercialización y ventas',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
      'Entrega',
      'Devoluciones',
      'Atención a clientes',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-4-4-2',
    sectionLogicalId: 'iso9001-2015-sec-4',
    code: '4.4.2',
    title: 'Información documentada de los procesos',
    position: 5,
    summary:
      'Mantener y conservar la información documentada necesaria para operar los procesos y dar confianza de que se ejecutan según lo planificado.',
    requirementText:
      'En la medida necesaria, la organización mantiene información documentada que respalda la operación de sus procesos y conserva la información documentada que evidencia que esos procesos se realizan conforme a lo planificado.',
    documentedInformation:
      'Mantener: información documentada necesaria para apoyar la operación de los procesos. Conservar: información documentada que demuestre que los procesos se realizan según lo planificado.',
    expectedEvidence:
      'Procedimientos e instructivos vigentes para recepción, almacenamiento, surtido, embarque y devoluciones.\nRegistros operativos completos que demuestran ejecución conforme a lo planificado.\nCriterio definido por la organización sobre qué documentar según complejidad y competencia del personal.',
    documents: [
      'Procedimientos de recepción, almacenamiento FEFO/PEPS y surtido.',
      'Instructivos de trabajo en andén y embarque.',
      'Lista maestra de documentos.',
    ],
    records: [
      'Registros de recepción con pedimento, lote y caducidad.',
      'Listas de surtido verificadas y evidencias de entrega firmadas.',
      'Registros de devoluciones y notas de crédito.',
    ],
    interviews: [
      'Supervisor de almacén: qué documentos usa y dónde los consulta.',
      'Responsable del SGC: cómo decidió qué procesos requieren documentación.',
      'Personal de andén: cómo registra la recepción e inspección.',
    ],
    observations: [
      'Disponibilidad de instructivos vigentes en el punto de uso.',
      'Llenado de registros en tiempo real, sin huecos ni llenado posterior.',
      'Registros en el WMS/ERP con trazabilidad de lote.',
    ],
    indicators: [
      'Porcentaje de registros completos en muestreo (registros completos / registros revisados × 100).',
    ],
    acceptableEvidence: [
      'Procedimiento de surtido vigente en el WMS y registros de surtido con lote y verificación para cada pedido muestreado.',
      'Evidencias de entrega digitales con firma del cliente vinculadas al pedido.',
    ],
    commonGaps: [
      'Procedimientos que no reflejan la práctica real del almacén.',
      'Registros incompletos o llenados de forma retroactiva.',
      'Documentos obsoletos en el punto de uso.',
    ],
    possibleNonconformities: [
      'No existen registros que demuestren que un proceso crítico (p. ej., recepción o embarque) se realizó según lo planificado.',
      'Falta información documentada necesaria para operar un proceso y ello genera errores recurrentes.',
    ],
    suggestedEvidence: [
      'Lista maestra de documentos.',
      'Procedimientos operativos por proceso.',
      'Instructivos de trabajo en punto de uso.',
      'Registros de recepción e inspección.',
      'Listas de surtido verificadas.',
      'Evidencias de entrega firmadas.',
      'Registros de devoluciones.',
      'Reportes del WMS/ERP.',
    ],
    auditQuestions: [
      '¿Cómo determinaron qué procesos necesitan procedimientos documentados?',
      'Muéstreme el procedimiento de recepción y los registros de las últimas tres recepciones.',
      '¿Cómo demuestran que el surtido se realizó conforme a lo planificado?',
      '¿Dónde consulta el personal los instructivos vigentes?',
      '¿Qué ocurre si un registro de embarque queda incompleto?',
    ],
    relatedProcesses: [
      'Sistema de gestión de calidad',
      'Recepción de mercancías',
      'Almacenamiento',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
      'Entrega',
      'Devoluciones',
      'Tecnologías de información',
    ],
    critical: false,
  },
];
