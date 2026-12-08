/**
 * ISO 9001:2015 — Capítulo 7 «Apoyo» (requisitos).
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

export const CHAPTER_7_REQUIREMENTS: readonly RequirementDefinition[] = [
  {
    logicalId: 'iso9001-2015-7-1-1',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.1.1',
    title: 'Generalidades',
    position: 16,
    summary:
      'Determinar y proporcionar los recursos necesarios para el SGC, considerando las capacidades internas y lo que se obtiene de proveedores externos.',
    requirementText:
      'La organización determina y proporciona los recursos necesarios para establecer, implementar, mantener y mejorar continuamente el SGC, tomando en cuenta las capacidades y limitaciones de los recursos internos existentes y lo que necesita obtener de proveedores externos.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Presupuesto anual que incluye recursos para el SGC (personal, capacitación, equipo, sistemas).\nAnálisis de capacidad interna (almacén, flota, personal) contra demanda.\nDecisiones documentadas de tercerizar (transportistas, agente aduanal, fumigación, calibración).\nRevisión por la dirección con conclusiones sobre suficiencia de recursos.',
    documents: [
      'Presupuesto aprobado.',
      'Análisis de capacidad (almacén, flota).',
      'Listado de servicios externos contratados.',
    ],
    records: [
      'Acta de revisión por la dirección (9.3.2 d y 9.3.3 c).',
      'Solicitudes y aprobaciones de recursos.',
      'Contratos con proveedores de servicios.',
    ],
    interviews: [
      'Dirección/finanzas: cómo se determinan y aprueban recursos.',
      'Gerente de operaciones: limitaciones actuales de capacidad y cómo se atienden.',
    ],
    observations: [
      'Saturación de almacén, andenes o equipos que indique falta de recursos.',
      'Disponibilidad de montacargas, lectores y vehículos.',
    ],
    indicators: [
      '% de ocupación de almacén (posiciones ocupadas / posiciones totales × 100).',
      '% de solicitudes de recursos del SGC atendidas.',
    ],
    acceptableEvidence: [
      'Análisis que identifica que la capacidad de refrigeración es insuficiente en temporada alta y decisión de rentar espacio externo.',
      'Decisión documentada de contratar agente aduanal y transportista refrigerado externos.',
    ],
    commonGaps: [
      'Recursos solicitados repetidamente sin respuesta.',
      'No se analizan limitaciones internas antes de crecer ventas.',
    ],
    possibleNonconformities: [
      'Falta evidente de recursos que provoca incumplimientos recurrentes (pedidos incompletos por falta de personal o espacio) sin acción de la dirección.',
      'No hay evidencia de que la organización haya determinado los recursos del SGC.',
    ],
    suggestedEvidence: [
      'Presupuesto anual.',
      'Análisis de capacidad de almacén.',
      'Acta de revisión por la dirección.',
      'Solicitud de recursos aprobada.',
      'Contrato con operador logístico.',
      'Plan de crecimiento.',
    ],
    auditQuestions: [
      '¿Cómo determinan los recursos necesarios para el SGC?',
      '¿Qué limitaciones tienen hoy en almacén, flota o personal?',
      '¿Qué recursos obtienen de externos y por qué?',
      '¿Qué recursos se aprobaron en la última revisión por la dirección?',
      'En piso: ¿tiene lo necesario para hacer su trabajo?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Compras',
      'Almacenamiento',
      'Embarque y distribución',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-1-2',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.1.2',
    title: 'Personas',
    position: 17,
    summary:
      'Determinar y proporcionar las personas necesarias para implementar el SGC y operar y controlar sus procesos.',
    requirementText:
      'La organización determina y proporciona el personal necesario para implementar eficazmente el SGC y para operar y controlar sus procesos.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Plantilla autorizada por área y turno contra plantilla real.\nAnálisis de cargas de trabajo (pedidos/hora, recepciones/día).\nPlan de cobertura de vacantes y ausencias (suplentes, personal temporal).\nPersonal asignado a funciones clave del SGC (inspección, calidad, control documental).',
    documents: ['Organigrama.', 'Plantilla autorizada.', 'Descripciones de puesto.'],
    records: [
      'Reporte de rotación y vacantes.',
      'Programación de turnos.',
      'Registro de contratación de personal temporal en temporada alta.',
    ],
    interviews: [
      'Recursos humanos: vacantes críticas y tiempo de cobertura.',
      'Jefe de almacén: si el personal es suficiente para surtir y recibir a tiempo.',
    ],
    observations: [
      'Número de personas por turno en andén y surtido vs. lo planificado.',
      'Horas extra excesivas o actividades sin realizar por falta de personal.',
    ],
    indicators: [
      '% de cobertura de plantilla = plazas ocupadas / plazas autorizadas × 100.',
      'Rotación de personal mensual (%).',
      'Pedidos surtidos por persona-hora.',
    ],
    acceptableEvidence: [
      'Plantilla por turno calculada con base en volumen de pedidos y ajustada en temporada alta con personal temporal capacitado.',
      'Existencia de un inspector de recepción asignado en cada turno de descarga.',
    ],
    commonGaps: [
      'Alta rotación sin análisis de causas.',
      'Funciones clave cubiertas por una sola persona sin suplente.',
    ],
    possibleNonconformities: [
      'Actividades de control (inspección de recepción, liberación) no realizadas por falta de personal.',
      'No se asigna personal para operar procesos del SGC declarados.',
    ],
    suggestedEvidence: [
      'Organigrama.',
      'Plantilla autorizada vs real.',
      'Análisis de cargas de trabajo.',
      'Programación de turnos.',
      'Reporte de rotación.',
      'Matriz de suplencias.',
    ],
    auditQuestions: [
      '¿Cómo determinan cuánto personal se requiere por turno?',
      '¿Qué pasa cuando falta el inspector de recepción?',
      '¿Qué vacantes críticas tienen y desde cuándo?',
      '¿Cómo refuerzan la plantilla en temporada alta?',
    ],
    relatedProcesses: [
      'Dirección',
      'Recursos humanos',
      'Recepción de mercancías',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-1-3',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.1.3',
    title: 'Infraestructura',
    position: 18,
    summary:
      'Determinar, proporcionar y mantener la infraestructura necesaria (instalaciones, equipos, transporte, TIC) para procesos y productos conformes.',
    requirementText:
      'La organización determina, proporciona y mantiene la infraestructura requerida para operar sus procesos y lograr la conformidad de productos y servicios, que puede abarcar edificios y servicios asociados, equipos —incluidos hardware y software—, recursos de transporte y tecnologías de información y comunicación.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Inventario de infraestructura: almacén, andenes, racks, cámaras de refrigeración, montacargas, vehículos, ERP/WMS.\nPrograma de mantenimiento preventivo y su cumplimiento.\nRegistros de mantenimiento correctivo y tiempo de respuesta.\nRespaldo y disponibilidad de sistemas (ERP/WMS, servidores).',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito sanitario (NOM-251 / regulación aplicable): las instalaciones y vehículos que manejan alimentos deben cumplir condiciones sanitarias de construcción, limpieza y control de plagas; verificar por separado de ISO 9001.',
    documents: [
      'Listado maestro de infraestructura y equipos.',
      'Programa de mantenimiento preventivo.',
      'Plan de respaldo y recuperación de TI.',
    ],
    records: [
      'Órdenes de trabajo de mantenimiento.',
      'Bitácoras de mantenimiento de vehículos y montacargas.',
      'Registros de respaldo de información.',
    ],
    interviews: [
      'Responsable de mantenimiento: programa y fallas recurrentes.',
      'TI: disponibilidad del ERP/WMS y respaldos.',
      'Jefe de flota: estado de las unidades de reparto.',
    ],
    observations: [
      'Estado de racks, pisos, andenes, puertas y cortinas.',
      'Condición de montacargas y vehículos; etiquetas de mantenimiento.',
      'Operación de equipos de refrigeración si aplica.',
    ],
    indicators: [
      '% de cumplimiento de mantenimiento preventivo = OT preventivas realizadas / programadas × 100.',
      'Disponibilidad de flota (%).',
      'Tiempo de inactividad del WMS (horas/mes).',
    ],
    acceptableEvidence: [
      'Programa anual de mantenimiento de montacargas y cámaras con 95 % de cumplimiento y órdenes cerradas.',
      'Respaldo diario del ERP verificado mensualmente con prueba de restauración.',
    ],
    commonGaps: [
      'Mantenimiento solo correctivo.',
      'Racks dañados sin reportar.',
      'Sistemas sin respaldo probado.',
    ],
    possibleNonconformities: [
      'Infraestructura en condiciones que afectan la conformidad del producto (cámara fuera de rango sin acción, techos con goteras sobre producto).',
      'Falla recurrente de equipo crítico sin mantenimiento.',
    ],
    suggestedEvidence: [
      'Listado de infraestructura.',
      'Programa de mantenimiento preventivo.',
      'Órdenes de trabajo.',
      'Bitácora de vehículos.',
      'Plan de respaldo TI.',
      'Checklist de inspección de racks.',
      'Contratos de mantenimiento externo.',
    ],
    auditQuestions: [
      '¿Qué infraestructura consideran crítica para la conformidad del producto?',
      'Muéstreme el programa de mantenimiento y su cumplimiento.',
      'En recorrido: ¿cuándo se dio mantenimiento a este montacargas o cámara?',
      '¿Qué pasa si el WMS se cae durante el surtido?',
      '¿Cómo aseguran que las unidades de reparto estén en condiciones?',
    ],
    relatedProcesses: [
      'Mantenimiento e infraestructura',
      'Tecnologías de información',
      'Almacenamiento',
      'Embarque y distribución',
      'Entrega',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-1-4',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.1.4',
    title: 'Ambiente para la operación de los procesos',
    position: 19,
    summary:
      'Determinar, proporcionar y mantener el ambiente (factores sociales, psicológicos y físicos) adecuado para operar los procesos y lograr conformidad.',
    requirementText:
      'La organización determina, proporciona y mantiene el ambiente necesario para operar sus procesos y lograr la conformidad de productos y servicios, combinando factores humanos y físicos como los sociales (p. ej. trato no discriminatorio, ausencia de conflictos), los psicológicos (p. ej. manejo del estrés y del agotamiento) y los físicos (p. ej. temperatura, iluminación, humedad, ventilación, higiene y ruido).',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Condiciones ambientales definidas por tipo de producto (seco, refrigerado, congelado): temperatura, humedad, iluminación.\nMonitoreo de temperatura en almacén y cámaras con registros.\nIluminación suficiente para leer etiquetas, lotes y caducidades en surtido.\nAcciones de clima laboral y factores psicosociales (p. ej. encuestas, NOM-035).',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito de inocuidad (ISO 22000/FSSC/HACCP, no ISO 9001): el control de cadena de frío como medida de control de peligros debe gestionarse en el sistema de inocuidad; aquí solo se evalúa como condición para la conformidad del producto.',
    documents: [
      'Especificación de condiciones de almacenamiento por familia de producto.',
      'Política de prevención de riesgos psicosociales.',
    ],
    records: [
      'Registros de temperatura y humedad.',
      'Resultados de encuestas de clima laboral.',
      'Mediciones de iluminación.',
    ],
    interviews: [
      'Jefe de almacén: cómo controla condiciones de almacenamiento por producto.',
      'Recursos humanos: acciones de clima laboral y cargas de trabajo.',
    ],
    observations: [
      'Termómetros/dataloggers en operación y registros al día.',
      'Iluminación en pasillos de surtido y área de inspección.',
      'Orden y limpieza general.',
    ],
    indicators: ['% de lecturas de temperatura dentro de rango.', 'Índice de clima laboral.'],
    acceptableEvidence: [
      'Almacén de secos con registro diario de temperatura y humedad y acción definida cuando se exceden límites de fichas técnicas.',
      'Encuesta de clima anual con plan de acción para turnos nocturnos.',
    ],
    commonGaps: [
      'Condiciones de almacenamiento no definidas para productos sensibles.',
      'Registros de temperatura con huecos o datos repetidos.',
    ],
    possibleNonconformities: [
      'Producto almacenado fuera de las condiciones indicadas por el fabricante sin evaluación.',
      'Área de inspección sin iluminación suficiente que impide verificar etiquetado y lote.',
    ],
    suggestedEvidence: [
      'Especificación de condiciones de almacenamiento.',
      'Bitácora de temperatura y humedad.',
      'Descarga de datalogger.',
      'Estudio de iluminación.',
      'Encuesta de clima laboral.',
      'Plan de acción de clima.',
    ],
    auditQuestions: [
      '¿Qué condiciones ambientales requieren sus productos y dónde están definidas?',
      'Muéstreme los registros de temperatura del último mes.',
      '¿Qué hacen cuando la temperatura sale de rango?',
      '¿Cómo atienden factores como estrés o cargas excesivas en temporada alta?',
    ],
    relatedProcesses: [
      'Almacenamiento',
      'Mantenimiento e infraestructura',
      'Recursos humanos',
      'Inspección y liberación',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-1-5-1',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.1.5.1',
    title: 'Generalidades',
    position: 20,
    summary:
      'Proporcionar y mantener recursos de seguimiento y medición adecuados y aptos, y conservar evidencia de su idoneidad.',
    requirementText:
      'Cuando se emplean el seguimiento o la medición para verificar la conformidad de productos y servicios, la organización determina y proporciona los recursos que aseguran resultados válidos y confiables, se asegura de que sean adecuados al tipo de actividad y de que se mantengan aptos para su propósito, y conserva información documentada que demuestre esa idoneidad.',
    documentedInformation:
      'Conservar: información documentada que evidencie que los recursos de seguimiento y medición son idóneos para su propósito.',
    expectedEvidence:
      'Listado de equipos de medición: básculas, termómetros, dataloggers, termómetros de punción, lectores.\nJustificación de que cada equipo tiene rango y resolución adecuados a la verificación que realiza.\nRegistros de verificación periódica y mantenimiento de equipos.\nIdentificación del estado de los equipos en piso.',
    documents: [
      'Listado maestro de equipos de medición.',
      'Procedimiento de control de equipos de medición.',
    ],
    records: [
      'Registros de verificación interna (p. ej. báscula con pesas patrón).',
      'Registros de mantenimiento de equipos de medición.',
      'Evidencia de adecuación (rango, resolución, exactitud).',
    ],
    interviews: [
      'Responsable de calidad: cómo determinó qué equipos se requieren y su idoneidad.',
      'Inspector de recepción: cómo verifica el equipo antes de usarlo.',
    ],
    observations: [
      'Básculas de recepción y embarque identificadas y en buen estado.',
      'Termómetros usados en recepción con etiqueta de estado.',
    ],
    indicators: [
      '% de equipos con verificación vigente = equipos vigentes / equipos totales × 100.',
    ],
    acceptableEvidence: [
      'Listado de 12 equipos con rango, resolución, uso y frecuencia de verificación; básculas verificadas semanalmente con pesa patrón y registro.',
      'Termómetros de recepción verificados mensualmente contra termómetro de referencia.',
    ],
    commonGaps: [
      'Equipos en uso que no aparecen en el listado.',
      'No se justifica la resolución adecuada para la tolerancia a verificar.',
    ],
    possibleNonconformities: [
      'Equipos usados para aceptar producto sin evidencia de ser aptos para su propósito.',
      'No se conserva información documentada de la idoneidad de los equipos.',
    ],
    suggestedEvidence: [
      'Listado maestro de equipos de medición.',
      'Procedimiento de control de equipos.',
      'Registro de verificación de básculas.',
      'Registro de verificación de termómetros.',
      'Etiquetas de estado.',
      'Bitácora de mantenimiento de equipos.',
    ],
    auditQuestions: [
      '¿Qué equipos usan para verificar que el producto cumple requisitos?',
      '¿Cómo determinaron que son adecuados para esa medición?',
      'Muéstreme la última verificación de la báscula de recepción.',
      'En piso: ¿cómo sabe que este termómetro está en buen estado?',
    ],
    relatedProcesses: [
      'Inspección y liberación',
      'Recepción de mercancías',
      'Embarque y distribución',
      'Mantenimiento e infraestructura',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-1-5-2',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.1.5.2',
    title: 'Trazabilidad de las mediciones',
    position: 21,
    summary:
      'Cuando la trazabilidad de la medición sea requisito o esencial, calibrar/verificar, identificar y proteger el equipo, y evaluar el impacto de equipos no aptos.',
    requirementText:
      'Cuando la trazabilidad de las mediciones sea un requisito o la organización la considere esencial para confiar en los resultados, el equipo de medición se calibra o verifica a intervalos definidos o antes de su uso contra patrones trazables (o se documenta la base utilizada si no existen), se identifica para conocer su estado y se protege contra ajustes, daños o deterioro que invaliden su calibración. Si un equipo resulta no apto, la organización evalúa el efecto sobre la validez de resultados previos y toma las acciones apropiadas.',
    documentedInformation:
      'Conservar: base utilizada para calibrar o verificar cuando no existan patrones internacionales o nacionales.',
    expectedEvidence:
      'Certificados de calibración vigentes emitidos por laboratorio acreditado (p. ej. EMA) con trazabilidad a patrones nacionales.\nPrograma de calibración con intervalos definidos.\nEtiquetas de estado de calibración en los equipos.\nProtección contra ajustes (sellos, bloqueo de calibración).\nAnálisis de impacto cuando un equipo resultó fuera de tolerancia.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: si se usan dataloggers o termómetros para vigilar cadena de frío, incluirlos en el programa de calibración trazable aunque la medición se gestione también en el sistema de inocuidad.',
    documents: [
      'Programa de calibración.',
      'Procedimiento de control de equipos de medición.',
      'Criterios de aceptación de resultados de calibración.',
    ],
    records: [
      'Certificados de calibración.',
      'Evaluación de certificados contra tolerancias.',
      'Registros de análisis de impacto por equipo fuera de tolerancia.',
    ],
    interviews: [
      'Responsable de metrología/calidad: cómo revisa certificados y qué hace si un equipo sale fuera de tolerancia.',
      'Operador de báscula: qué hace si ve la etiqueta vencida o el sello roto.',
    ],
    observations: [
      'Etiquetas de calibración vigentes y legibles.',
      'Sellos de protección intactos en básculas.',
      'Equipos fuera de uso segregados e identificados.',
    ],
    indicators: [
      '% de cumplimiento del programa de calibración.',
      'Número de equipos encontrados fuera de tolerancia por año.',
    ],
    acceptableEvidence: [
      'Báscula de embarque calibrada anualmente por laboratorio acreditado, certificado revisado contra error máximo permitido y etiqueta con fecha de próxima calibración.',
      'Registro de evaluación: termómetro fuera de tolerancia, se revisaron recepciones de los 30 días previos sin impacto.',
    ],
    commonGaps: [
      'Certificados archivados sin revisión de resultados.',
      'Laboratorio sin acreditación ni evidencia de trazabilidad.',
      'Etiquetas sin fecha de vencimiento.',
    ],
    possibleNonconformities: [
      'Equipo con calibración vencida usado para aceptar o liberar producto.',
      'Equipo detectado fuera de tolerancia sin evaluación del impacto en resultados previos.',
    ],
    suggestedEvidence: [
      'Programa de calibración.',
      'Certificados de calibración acreditados.',
      'Etiquetas de estado.',
      'Registro de revisión de certificados.',
      'Registro de análisis de impacto.',
      'Acreditación del laboratorio.',
      'Registro de equipos fuera de servicio.',
    ],
    auditQuestions: [
      '¿Qué equipos requieren calibración trazable y por qué?',
      'Muéstreme el certificado de la báscula y dígame si cumple la tolerancia.',
      '¿Qué hicieron la última vez que un equipo salió fuera de tolerancia?',
      '¿Cómo protegen los equipos contra ajustes no autorizados?',
      'En piso: ¿dónde se ve el estado de calibración de este equipo?',
    ],
    relatedProcesses: [
      'Inspección y liberación',
      'Recepción de mercancías',
      'Embarque y distribución',
      'Mantenimiento e infraestructura',
      'Sistema de gestión de calidad',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-1-6',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.1.6',
    title: 'Conocimientos de la organización',
    position: 22,
    summary:
      'Determinar, mantener y poner a disposición los conocimientos necesarios para la operación, y prever cómo adquirir conocimientos adicionales.',
    requirementText:
      'La organización determina los conocimientos necesarios para operar sus procesos y lograr la conformidad de productos y servicios, los mantiene y los pone a disposición en lo que se requiera, y ante necesidades y tendencias cambiantes considera sus conocimientos actuales y define cómo adquirir o acceder a los adicionales. Estos conocimientos pueden provenir de fuentes internas (experiencia, lecciones aprendidas, propiedad intelectual) o externas (normas, academia, conferencias, clientes y proveedores).',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Identificación de conocimientos críticos: clasificación arancelaria, requisitos de importación, etiquetado, manejo de producto, FEFO, uso del WMS.\nRepositorio de conocimiento (manuales, instructivos, lecciones aprendidas) accesible al personal.\nMecanismos para evitar pérdida de conocimiento por rotación (manuales, suplentes, entrega-recepción).\nActualización ante cambios (nuevas reglas aduaneras, nuevos productos, nuevos clientes).',
    documents: [
      'Matriz de conocimientos críticos por proceso.',
      'Instructivos y manuales operativos.',
      'Base de lecciones aprendidas.',
    ],
    records: [
      'Registros de transferencia de conocimiento (entrega-recepción de puesto).',
      'Suscripciones a actualizaciones regulatorias o comerciales.',
      'Registros de lecciones aprendidas de quejas o incidentes.',
    ],
    interviews: [
      'Gerente de importación: cómo se mantiene actualizado en requisitos aduaneros.',
      'Supervisor: cómo se transmite el conocimiento a personal de nuevo ingreso.',
    ],
    observations: [
      'Disponibilidad de instructivos en puntos de uso (andén, surtido).',
      'Uso del repositorio de conocimiento por el personal.',
    ],
    indicators: [
      '% de conocimientos críticos documentados.',
      'Número de lecciones aprendidas registradas y difundidas por periodo.',
    ],
    acceptableEvidence: [
      'Matriz que identifica el conocimiento de clasificación arancelaria concentrado en una persona y plan de documentación y suplente.',
      'Base de fichas técnicas por producto con condiciones de almacenamiento y vida de anaquel accesible en el WMS.',
    ],
    commonGaps: [
      'Conocimiento crítico concentrado en una persona sin respaldo.',
      'Lecciones aprendidas no se documentan ni difunden.',
    ],
    possibleNonconformities: [
      'Pérdida de conocimiento que provoca errores recurrentes (p. ej. pedimentos rechazados tras salida de personal clave) sin acción.',
      'No se identifican los conocimientos necesarios para los procesos.',
    ],
    suggestedEvidence: [
      'Matriz de conocimientos críticos.',
      'Manual de importación.',
      'Repositorio de fichas técnicas.',
      'Formato de lecciones aprendidas.',
      'Acta de entrega-recepción de puesto.',
      'Boletines regulatorios.',
      'Instructivos en puntos de uso.',
    ],
    auditQuestions: [
      '¿Qué conocimientos son críticos para su operación y dónde están documentados?',
      '¿Qué pasaría si se va la persona que clasifica fracciones arancelarias?',
      '¿Cómo se enteran de cambios en requisitos de importación o etiquetado?',
      'Muéstreme una lección aprendida reciente y cómo se difundió.',
      'En piso: ¿dónde consulta cómo manejar un producto nuevo?',
    ],
    relatedProcesses: [
      'Sistema de gestión de calidad',
      'Recursos humanos',
      'Importación',
      'Almacenamiento',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-2',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.2',
    title: 'Competencia',
    position: 23,
    summary:
      'Definir la competencia requerida, asegurarla por educación/formación/experiencia, tomar acciones cuando falte y conservar evidencia.',
    requirementText:
      'La organización determina la competencia necesaria de las personas que, bajo su control, realizan trabajos que afectan el desempeño y la eficacia del SGC; asegura que sean competentes con base en educación, formación o experiencia apropiadas; cuando corresponde, toma acciones para adquirir la competencia requerida y evalúa su eficacia; y conserva información documentada como evidencia de la competencia.',
    documentedInformation:
      'Conservar: información documentada que evidencie la competencia de las personas.',
    expectedEvidence:
      'Perfiles de puesto con requisitos de educación, formación, experiencia y habilidades.\nExpedientes con evidencia de cumplimiento del perfil (títulos, constancias, cartas de experiencia).\nPrograma de capacitación basado en brechas de competencia.\nEvaluación de eficacia de la capacitación (examen práctico, desempeño).\nCompetencia de personal externo bajo control (choferes subcontratados, temporales).',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: incluir en el perfil del personal de almacén capacitación en buenas prácticas de manejo de alimentos; su exigencia proviene de la regulación sanitaria, no de ISO 9001.',
    documents: [
      'Descripciones y perfiles de puesto.',
      'Matriz de competencias/habilidades.',
      'Programa anual de capacitación.',
    ],
    records: [
      'Constancias de capacitación y listas de asistencia.',
      'Evaluaciones de eficacia de la capacitación.',
      'Expedientes de personal con evidencia de competencia.',
    ],
    interviews: [
      'Recursos humanos: cómo se detectan brechas de competencia.',
      'Inspector de recepción o montacarguista: qué capacitación recibió y cómo lo evaluaron.',
      'Supervisor: cómo verifica que un nuevo surtidor ya es competente.',
    ],
    observations: [
      'Desempeño del personal en tareas críticas (inspección, surtido FEFO, captura de lotes).',
      'Operadores de montacargas con licencia o autorización vigente.',
    ],
    indicators: [
      '% de cumplimiento del programa de capacitación.',
      '% de personal que cumple perfil = personas que cumplen / personas evaluadas × 100.',
      '% de capacitaciones evaluadas como eficaces.',
    ],
    acceptableEvidence: [
      'Inspector de recepción con perfil cumplido, capacitación en revisión de COA y etiquetado, y evaluación práctica aprobada.',
      'Matriz de habilidades de surtidores con nivel por actividad y plan para cerrar brechas.',
    ],
    commonGaps: [
      'Capacitación sin evaluación de eficacia.',
      'Perfiles de puesto desactualizados.',
      'Personal temporal sin inducción documentada.',
    ],
    possibleNonconformities: [
      'Personal que realiza actividades críticas (liberación de producto, clasificación arancelaria) sin evidencia de competencia.',
      'No se conserva información documentada de la competencia.',
    ],
    suggestedEvidence: [
      'Perfiles de puesto.',
      'Matriz de competencias.',
      'Programa de capacitación.',
      'Constancias DC-3.',
      'Evaluación de eficacia.',
      'Expedientes de personal.',
      'Registro de inducción de temporales.',
    ],
    auditQuestions: [
      '¿Cómo definieron la competencia requerida para el inspector de recepción?',
      'Muéstreme el expediente de este operador y la evidencia de su competencia.',
      '¿Cómo evalúan si la capacitación fue eficaz?',
      'En piso: ¿qué capacitación recibió para hacer esta actividad?',
      '¿Cómo aseguran la competencia de choferes y personal subcontratado?',
    ],
    relatedProcesses: [
      'Recursos humanos',
      'Dirección',
      'Inspección y liberación',
      'Preparación de pedidos y surtido',
      'Importación',
      'Entrega',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-3',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.3',
    title: 'Toma de conciencia',
    position: 24,
    summary:
      'Asegurar que el personal sea consciente de la política y objetivos de calidad, de su contribución al SGC y de las consecuencias de incumplir.',
    requirementText:
      'La organización asegura que las personas que trabajan bajo su control conozcan la política de la calidad y los objetivos que les corresponden, comprendan cómo contribuyen a la eficacia del SGC y los beneficios de un mejor desempeño, y conozcan las consecuencias de no cumplir los requisitos del sistema.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Personal que explica con sus palabras la política y cómo aplica a su puesto.\nPrograma de inducción que incluye política, objetivos y consecuencias del incumplimiento.\nComunicación de resultados de indicadores y de quejas al personal operativo.\nEjemplos compartidos de consecuencias (devoluciones, multas, pérdida de cliente).',
    documents: [
      'Programa de inducción.',
      'Material de sensibilización.',
      'Política de la calidad publicada.',
    ],
    records: [
      'Listas de asistencia a pláticas de sensibilización.',
      'Evaluaciones de inducción.',
      'Minutas de juntas de arranque de turno.',
    ],
    interviews: [
      'Surtidor o chofer: cómo su trabajo afecta al cliente y qué pasa si hay un error.',
      'Personal de atención a clientes: cuáles son los objetivos de su área.',
    ],
    observations: [
      'Política y tableros de indicadores visibles en áreas de trabajo.',
      'Juntas de arranque de turno donde se comentan errores y resultados.',
    ],
    indicators: [
      '% de personal entrevistado que conoce política y objetivos.',
      '% de personal con inducción al SGC.',
    ],
    acceptableEvidence: [
      'Chofer que explica que entregar sin evidencia firmada genera reclamaciones y notas de crédito, y conoce el objetivo de entregas completas.',
      'Junta diaria de 10 minutos con resultados de errores de surtido del día anterior.',
    ],
    commonGaps: [
      'Personal que recita la política sin entender su aplicación.',
      'No se comunican a operación las consecuencias de errores.',
    ],
    possibleNonconformities: [
      'Personal de áreas críticas desconoce la política, sus objetivos y su contribución.',
      'No hay evidencia de acciones para la toma de conciencia.',
    ],
    suggestedEvidence: [
      'Programa de inducción.',
      'Presentación de sensibilización.',
      'Listas de asistencia.',
      'Evaluación de inducción.',
      'Minutas de juntas de turno.',
      'Tableros de indicadores.',
      'Carteles de política.',
    ],
    auditQuestions: [
      '¿Qué dice la política de la calidad y qué significa para su trabajo?',
      '¿Cuál es el objetivo de su área?',
      '¿Qué pasa si surte un lote con caducidad menor a la que pide el cliente?',
      '¿Cómo se entera de las quejas relacionadas con su área?',
    ],
    relatedProcesses: [
      'Recursos humanos',
      'Dirección',
      'Sistema de gestión de calidad',
      'Preparación de pedidos y surtido',
      'Entrega',
      'Atención a clientes',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-4',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.4',
    title: 'Comunicación',
    position: 25,
    summary:
      'Definir las comunicaciones internas y externas del SGC: qué, cuándo, a quién, cómo y quién comunica.',
    requirementText:
      'La organización determina las comunicaciones internas y externas pertinentes al SGC, estableciendo qué se comunicará, cuándo, a quién, cómo y quién lo hará.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Matriz de comunicación con qué, cuándo, a quién, cómo y quién.\nComunicaciones externas definidas: clientes (avisos de retraso, faltantes), proveedores extranjeros, agente aduanal, transportistas, autoridades.\nComunicación interna: juntas, tableros, correos, grupos de mensajería.\nEvidencia de que las comunicaciones ocurren según lo definido.',
    documents: [
      'Matriz o procedimiento de comunicación.',
      'Directorio de contactos de clientes, proveedores y agente aduanal.',
    ],
    records: [
      'Minutas de juntas.',
      'Correos de notificación a clientes y proveedores.',
      'Registros de comunicación con autoridades o agente aduanal.',
    ],
    interviews: [
      'Atención a clientes: cómo y cuándo avisa al cliente de faltantes o retrasos.',
      'Compras/importación: cómo comunica requisitos al proveedor extranjero y al agente aduanal.',
    ],
    observations: [
      'Tableros de comunicación actualizados.',
      'Canales usados entre almacén, ventas y distribución.',
    ],
    indicators: [
      '% de clientes notificados de faltantes antes del embarque.',
      'Tiempo de respuesta a comunicaciones de clientes (horas).',
    ],
    acceptableEvidence: [
      'Matriz que define que ventas notifica al cliente por correo antes de las 12:00 los faltantes del pedido del día siguiente, con evidencia.',
      'Junta semanal operaciones-ventas con minuta y acuerdos.',
    ],
    commonGaps: [
      'Comunicaciones críticas por canales informales sin respaldo.',
      'Matriz que no incluye comunicación externa.',
    ],
    possibleNonconformities: [
      'Fallas de comunicación recurrentes que generan incumplimientos al cliente sin que se hayan definido responsables ni canales.',
      'No se han determinado las comunicaciones pertinentes del SGC.',
    ],
    suggestedEvidence: [
      'Matriz de comunicación.',
      'Minutas de juntas.',
      'Correos a clientes.',
      'Correos a proveedores y agente aduanal.',
      'Tableros de comunicación.',
      'Directorio de contactos.',
    ],
    auditQuestions: [
      '¿Qué comunicaciones internas y externas definieron para el SGC?',
      '¿Quién avisa al cliente cuando un pedido saldrá incompleto y cómo?',
      'Muéstreme evidencia de la última comunicación al agente aduanal sobre un cambio de documentación.',
      '¿Cómo se enteran en almacén de un cambio en requisitos de un cliente?',
    ],
    relatedProcesses: [
      'Sistema de gestión de calidad',
      'Dirección',
      'Atención a clientes',
      'Comercialización y ventas',
      'Importación',
      'Embarque y distribución',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-5-1',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.5.1',
    title: 'Generalidades',
    position: 26,
    summary:
      'El SGC incluye la información documentada exigida por la norma y la que la organización determine necesaria para su eficacia.',
    requirementText:
      'El SGC comprende la información documentada que exige la norma y la que la organización define como necesaria para su eficacia. Su extensión puede variar según el tamaño y tipo de actividades, la complejidad de los procesos y sus interacciones y la competencia de las personas.',
    documentedInformation:
      'Mantener/Conservar: la información documentada exigida por la norma y la que la organización determine necesaria.',
    expectedEvidence:
      'Listado maestro de documentos y registros.\nIdentificación de la información documentada exigida por la norma (alcance, política, objetivos, competencia, etc.).\nDocumentos adicionales definidos por la organización según riesgos (instructivos de surtido, recepción, importación).\nCoherencia entre la extensión de la documentación y la complejidad de la operación.',
    documents: [
      'Listado maestro de documentos.',
      'Manual o mapa del SGC.',
      'Procedimientos e instructivos operativos.',
    ],
    records: [
      'Listado de registros con tiempo de retención.',
      'Registros exigidos por la norma disponibles.',
    ],
    interviews: [
      'Coordinador del SGC: cómo decidió qué documentos son necesarios.',
      'Personal operativo: qué documentos usa para su trabajo.',
    ],
    observations: [
      'Uso de instructivos en piso.',
      'Existencia de documentos exigidos por la norma.',
    ],
    indicators: [
      '% de información documentada requerida por la norma disponible.',
      'Número de hallazgos por documentación faltante.',
    ],
    acceptableEvidence: [
      'Listado maestro con 35 documentos y 40 registros, con matriz que relaciona cada requisito de la norma con su evidencia documental.',
      'Instructivo de recepción de importación que incluye revisión de pedimento, COA y etiquetado.',
    ],
    commonGaps: [
      'Documentación excesiva que no se usa.',
      'Procesos críticos sin instructivo cuando hay rotación alta.',
    ],
    possibleNonconformities: [
      'Falta información documentada exigida por la norma (p. ej. alcance, política, objetivos, registros de competencia).',
      'Ausencia de documentos que la propia organización definió como necesarios.',
    ],
    suggestedEvidence: [
      'Listado maestro de documentos.',
      'Listado maestro de registros.',
      'Matriz de requisitos vs documentos.',
      'Manual del SGC.',
      'Procedimientos operativos.',
      'Instructivos de trabajo.',
    ],
    auditQuestions: [
      '¿Qué información documentada exige la norma y dónde está?',
      '¿Con qué criterio decidieron qué procesos requieren procedimiento?',
      'Muéstreme el listado maestro de documentos.',
      'En piso: ¿qué documento consulta para hacer su actividad?',
    ],
    relatedProcesses: ['Sistema de gestión de calidad', 'Dirección', 'Tecnologías de información'],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-5-2',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.5.2',
    title: 'Creación y actualización',
    position: 27,
    summary:
      'Al crear y actualizar información documentada, asegurar identificación/descripción, formato y soporte adecuados y su revisión y aprobación.',
    requirementText:
      'Al crear y actualizar información documentada, la organización asegura, según sea apropiado, su identificación y descripción (p. ej. título, fecha, autor o número de referencia), un formato y soporte adecuados (idioma, versión de software, gráficos, papel o electrónico) y su revisión y aprobación en cuanto a conveniencia y adecuación.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Documentos con código, título, versión, fecha, elaboró y aprobó.\nEvidencia de revisión y aprobación antes de su emisión.\nFormato y medio definidos (papel en andén, electrónico en ERP).\nControl de cambios que describe qué se modificó.',
    documents: [
      'Procedimiento de control de información documentada.',
      'Plantilla estándar de documentos.',
    ],
    records: [
      'Registros de aprobación (firmas físicas o electrónicas).',
      'Historial de cambios de documentos.',
      'Solicitudes de creación/modificación.',
    ],
    interviews: [
      'Coordinador del SGC: flujo de elaboración, revisión y aprobación.',
      'Dueño de proceso: cómo solicita un cambio a un documento.',
    ],
    observations: [
      'Documentos en piso con identificación completa.',
      'Formatos en idioma entendible por el usuario.',
    ],
    indicators: [
      'Tiempo promedio de aprobación de cambios (días).',
      '% de documentos con identificación completa.',
    ],
    acceptableEvidence: [
      'Instructivo de surtido FEFO con código IT-ALM-03, versión 4, aprobado por gerente de operaciones y tabla de cambios.',
      'Documentos en ERP con flujo de aprobación electrónica registrado.',
    ],
    commonGaps: [
      'Documentos sin fecha o versión.',
      'Aprobación por personal sin autoridad definida.',
    ],
    possibleNonconformities: [
      'Documentos en uso sin revisión ni aprobación.',
      'Documentos sin identificación que impide saber si son válidos.',
    ],
    suggestedEvidence: [
      'Procedimiento de control de documentos.',
      'Plantilla de documentos.',
      'Solicitud de cambio de documento.',
      'Historial de cambios.',
      'Registro de aprobación electrónica.',
    ],
    auditQuestions: [
      '¿Cómo se crea y aprueba un documento nuevo?',
      'Muéstreme el historial de cambios de este instructivo.',
      '¿Quién tiene autoridad para aprobar documentos de almacén?',
      '¿Cómo deciden si un documento va en papel o electrónico?',
    ],
    relatedProcesses: ['Sistema de gestión de calidad', 'Tecnologías de información'],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-5-3-1',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.5.3.1',
    title: 'Disponibilidad y protección',
    position: 28,
    summary:
      'Controlar la información documentada para que esté disponible y adecuada donde se necesite y esté debidamente protegida.',
    requirementText:
      'La información documentada exigida por el SGC y por la norma se controla para asegurar que esté disponible y sea adecuada para su uso donde y cuando se necesite y que esté protegida de forma suficiente, por ejemplo frente a pérdida de confidencialidad, uso inapropiado o pérdida de integridad.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Documentos vigentes disponibles en puntos de uso (andén, surtido, embarques).\nControl de accesos y permisos en ERP/WMS y carpetas compartidas.\nRespaldos de información y protección contra pérdida.\nProtección de información confidencial de clientes y proveedores.',
    documents: [
      'Procedimiento de control de información documentada.',
      'Política de seguridad de la información.',
      'Matriz de accesos por perfil.',
    ],
    records: [
      'Registros de respaldo.',
      'Bitácora de altas/bajas de usuarios.',
      'Registros de distribución de documentos.',
    ],
    interviews: [
      'TI: cómo se protegen y respaldan registros de lotes y pedimentos.',
      'Personal operativo: dónde consulta el documento vigente.',
    ],
    observations: [
      'Documentos disponibles y legibles en áreas de trabajo.',
      'Registros de recepción protegidos de daño o pérdida.',
    ],
    indicators: [
      '% de puntos de uso con documentos vigentes disponibles.',
      'Número de incidentes de pérdida de información.',
    ],
    acceptableEvidence: [
      'Instructivos vigentes publicados en tabletas del andén con acceso de solo lectura.',
      'Expedientes de importación digitalizados con respaldo diario y permisos restringidos.',
    ],
    commonGaps: [
      'Carpetas compartidas sin control de permisos.',
      'Documentos en piso deteriorados o ilegibles.',
    ],
    possibleNonconformities: [
      'Documento necesario no disponible en el punto de uso.',
      'Pérdida de registros sin respaldo (p. ej. evidencias de entrega).',
    ],
    suggestedEvidence: [
      'Matriz de accesos.',
      'Registro de respaldos.',
      'Listado de distribución.',
      'Política de seguridad de la información.',
      'Procedimiento de control de documentos.',
    ],
    auditQuestions: [
      '¿Dónde está disponible el documento vigente para el personal de recepción?',
      '¿Cómo protegen los registros de lotes y pedimentos contra pérdida o alteración?',
      '¿Quién tiene acceso para modificar documentos en el sistema?',
      'Muéstreme la última prueba de restauración de respaldo.',
    ],
    relatedProcesses: [
      'Sistema de gestión de calidad',
      'Tecnologías de información',
      'Recepción de mercancías',
      'Importación',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-7-5-3-2',
    sectionLogicalId: 'iso9001-2015-sec-7',
    code: '7.5.3.2',
    title: 'Actividades de control',
    position: 29,
    summary:
      'Aplicar actividades de control (distribución, acceso, almacenamiento, cambios, conservación y disposición), incluida la información de origen externo y la evidencia de conformidad.',
    requirementText:
      'Para controlar la información documentada, la organización atiende, según corresponda, su distribución, acceso, recuperación y uso; su almacenamiento y preservación (incluida la legibilidad); el control de cambios y versiones; y su conservación y disposición final. La información documentada de origen externo que se determine necesaria se identifica y controla, y la conservada como evidencia de conformidad se protege contra modificaciones no intencionales; el acceso puede ser solo de consulta o de consulta y modificación.',
    documentedInformation:
      'Mantener/Conservar: según lo definido; la información conservada como evidencia de conformidad debe protegerse contra cambios no intencionados.',
    expectedEvidence:
      'Listado de documentos externos controlados: fichas técnicas, COA, requisitos de clientes, normas, reglas de comercio exterior.\nControl de versiones y retiro de documentos obsoletos.\nTiempos de retención y método de disposición final definidos por tipo de registro.\nRegistros protegidos contra modificación (PDF, bloqueo en ERP, bitácora de cambios).',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito sanitario (NOM-251 / regulación aplicable): la regulación sanitaria aplicable puede fijar plazos mínimos de conservación de registros de trazabilidad y control de producto; considerarlos al definir la tabla de retención.',
    documents: [
      'Procedimiento de control de información documentada.',
      'Listado de documentos externos.',
      'Tabla de retención de registros.',
    ],
    records: [
      'Registros de disposición final (destrucción de archivo).',
      'Bitácora de cambios en sistema.',
      'Registros de retiro de documentos obsoletos.',
    ],
    interviews: [
      'Coordinador del SGC: cómo controla documentos externos y obsoletos.',
      'Archivo/administración: tiempo de conservación de pedimentos y evidencias de entrega.',
    ],
    observations: [
      'Ausencia de documentos obsoletos en puntos de uso.',
      'Condiciones de archivo físico (humedad, orden, legibilidad).',
    ],
    indicators: [
      '% de documentos obsoletos encontrados en auditoría interna.',
      '% de registros recuperados en menos de 24 h ante solicitud.',
    ],
    acceptableEvidence: [
      'Fichas técnicas de proveedores extranjeros con fecha de vigencia registradas en listado externo y revisadas anualmente.',
      'Tabla de retención: pedimentos 5 años, evidencias de entrega 2 años, con registro de destrucción.',
    ],
    commonGaps: [
      'Documentos externos sin control de vigencia.',
      'Sin tiempo de retención definido.',
      'Archivo físico con registros ilegibles.',
    ],
    possibleNonconformities: [
      'Uso de versiones obsoletas en operación.',
      'Registros de conformidad modificados sin control o destruidos antes del plazo definido.',
    ],
    suggestedEvidence: [
      'Listado de documentos externos.',
      'Tabla de retención de registros.',
      'Registro de retiro de obsoletos.',
      'Registro de destrucción de archivo.',
      'Bitácora de cambios del ERP.',
      'Procedimiento de control de documentos.',
      'Fichas técnicas de proveedores controladas.',
    ],
    auditQuestions: [
      '¿Cómo controlan fichas técnicas, COA y requisitos de clientes que vienen del exterior?',
      '¿Cuánto tiempo conservan pedimentos y evidencias de entrega y dónde está definido?',
      '¿Cómo evitan el uso de versiones obsoletas?',
      '¿Cómo protegen los registros de inspección contra modificaciones?',
      'Muéstreme el registro de un documento que se dio de baja.',
    ],
    relatedProcesses: [
      'Sistema de gestión de calidad',
      'Tecnologías de información',
      'Importación',
      'Compras',
      'Entrega',
      'Atención a clientes',
    ],
    critical: false,
  },
];
