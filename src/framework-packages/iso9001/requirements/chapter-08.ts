/**
 * ISO 9001:2015 — Capítulo 8 «Operación» (requisitos).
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

export const CHAPTER_8_REQUIREMENTS: readonly RequirementDefinition[] = [
  {
    logicalId: 'iso9001-2015-8-1',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.1',
    title: 'Planificación y control operacional',
    position: 30,
    summary:
      'Planificar, implementar y controlar los procesos operativos: requisitos, criterios, recursos, control, información documentada, control de cambios y procesos externalizados.',
    requirementText:
      'La organización planifica, implementa y controla los procesos necesarios para cumplir los requisitos de provisión de productos y servicios y para ejecutar las acciones del capítulo 6: determina los requisitos de los productos y servicios, fija criterios para los procesos y para la aceptación, identifica los recursos necesarios para la conformidad, controla los procesos conforme a esos criterios y mantiene o conserva la información documentada necesaria para confiar en que los procesos se realizaron según lo planificado y para demostrar la conformidad. El resultado de la planificación se adecúa a la forma de operar; se controlan los cambios planificados, se revisan las consecuencias de los no previstos y se mitigan los efectos adversos, y se asegura el control de los procesos contratados externamente (8.4).',
    documentedInformation:
      'Mantener y conservar: la información documentada necesaria para confiar en que los procesos se ejecutaron según lo planificado y para demostrar la conformidad de productos y servicios (8.1 e).',
    expectedEvidence:
      'Mapa de procesos operativos desde importación hasta entrega con criterios de control y de aceptación definidos por etapa.\nCriterios de liberación de lote en recepción (COA, etiquetado en español, caducidad mínima, integridad de empaque) aplicados en registros reales.\nControl de cambios operativos, p.ej. cambio de almacén, de transportista o de agente aduanal, con análisis de impacto previo.\nContratos y controles sobre procesos externos: agente aduanal, almacén fiscal, transportistas de última milla.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: integrar en la planificación operativa los controles de cadena de frío y caducidad mínima de recepción, sin confundirlos con requisitos de ISO 9001.',
    documents: [
      'Procedimientos operativos de recepción, almacenamiento FEFO, surtido y embarque.',
      'Plan de control operativo o matriz de criterios de proceso y aceptación.',
      'Procedimiento de gestión del cambio.',
      'Fichas técnicas y especificaciones de producto aprobadas.',
    ],
    records: [
      'Registros de inspección y liberación de lotes.',
      'Solicitudes de cambio con análisis de riesgos y aprobación.',
      'Bitácoras de surtido y verificación de embarque.',
      'Evidencias de entrega firmadas.',
    ],
    interviews: [
      'Gerente de operaciones: cómo planifica capacidad de almacén y rutas ante picos de demanda.',
      'Jefe de almacén: criterios de aceptación en andén y qué hace si no se cumplen.',
      'Responsable de calidad: cómo se controlan cambios y procesos subcontratados.',
    ],
    observations: [
      'Recepción en andén aplicando criterios de aceptación escritos.',
      'Ubicación y rotación de inventario por FEFO/PEPS según lo planificado.',
      'Verificación de pedido antes de cargar la unidad.',
    ],
    indicators: [
      'Pedidos entregados completos y a tiempo (%) = pedidos OTIF / pedidos totales × 100.',
      'Lotes rechazados en recepción (%) = lotes rechazados / lotes recibidos × 100.',
      'Cambios implementados sin incidentes (%).',
    ],
    acceptableEvidence: [
      'Matriz de proceso de recepción con criterios de aceptación y registros de liberación de los últimos tres meses que los aplican.',
      'Solicitud de cambio de transportista con análisis de impacto, prueba piloto y aprobación de dirección.',
    ],
    commonGaps: [
      'Criterios de aceptación de producto existen solo de forma verbal o dependen del criterio del almacenista.',
      'Cambios operativos (nuevo almacén, nuevo WMS) sin evaluar consecuencias.',
      'Procesos externos (agente aduanal, transportista) sin criterios de control definidos.',
    ],
    possibleNonconformities: [
      'Se liberan lotes sin evidencia de cumplimiento de los criterios de aceptación establecidos.',
      'Un cambio no previsto (p.ej. falla de refrigeración o cambio de proveedor logístico) no fue revisado ni se tomaron acciones sobre sus efectos adversos.',
      'No existe control sobre procesos contratados externamente que afectan la conformidad.',
    ],
    suggestedEvidence: [
      'Mapa y fichas de procesos operativos.',
      'Matriz de criterios de proceso y aceptación.',
      'Procedimiento de control de cambios.',
      'Registros de liberación de lotes.',
      'Contratos con agente aduanal y transportistas.',
      'Plan de capacidad de almacén y transporte.',
      'Bitácora de cambios no planificados.',
    ],
    auditQuestions: [
      '¿Cómo determinan los requisitos y criterios de aceptación de cada producto antes de recibirlo?',
      'Muéstreme cómo se aplica en andén el criterio de aceptación de un lote recibido esta semana.',
      '¿Qué cambio operativo reciente hicieron y cómo evaluaron su impacto antes de implementarlo?',
      '¿Cómo controlan que el agente aduanal y los transportistas cumplan lo planificado?',
      '¿Qué información documentada conservan para demostrar que un pedido salió conforme?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Importación',
      'Recepción de mercancías',
      'Inspección y liberación',
      'Almacenamiento',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
      'Entrega',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-2-1',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.2.1',
    title: 'Comunicación con el cliente',
    position: 31,
    summary:
      'Definir la comunicación con el cliente: información de productos, consultas y pedidos, retroalimentación y quejas, propiedad del cliente y contingencias.',
    requirementText:
      'La comunicación con los clientes incluye proporcionar información sobre los productos y servicios; atender consultas, contratos y pedidos y sus modificaciones; obtener retroalimentación del cliente, incluidas las quejas; manejar o controlar la propiedad del cliente; y establecer requisitos específicos para acciones de contingencia cuando corresponda.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Catálogo y fichas técnicas vigentes entregados a clientes con información de presentación, vida útil y condiciones de almacenaje.\nCanales definidos para pedidos y cambios (portal, correo, EDI, ejecutivo de cuenta) con trazabilidad.\nRegistro de quejas y encuestas de satisfacción analizadas.\nProtocolo de contingencia comunicado a clientes clave (desabasto, retraso aduanal, retiro de lote).',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito sanitario (NOM-251 / regulación aplicable): la comunicación de retiros de producto del mercado debe seguir lo que establezca la autoridad sanitaria, independientemente de ISO 9001.',
    documents: [
      'Procedimiento de atención a clientes y quejas.',
      'Catálogo de productos y listas de precios vigentes.',
      'Política de devoluciones y notas de crédito.',
      'Plan de contingencia de abasto y comunicación a clientes.',
    ],
    records: [
      'Bitácora o CRM de consultas y cambios de pedido.',
      'Registro de quejas con seguimiento y cierre.',
      'Resultados de encuestas de satisfacción.',
      'Registros de control de propiedad del cliente (tarimas, contenedores, mercancía en consigna).',
    ],
    interviews: [
      'Ejecutivo de ventas: cómo se informa a clientes sobre cambios de presentación o faltantes.',
      'Atención a clientes: cómo registra y da seguimiento a quejas.',
      'Gerente comercial: qué acciones de contingencia se acordaron con clientes clave.',
    ],
    observations: [
      'Recepción y registro de un pedido o cambio de pedido en el sistema.',
      'Atención de una llamada o correo de queja.',
      'Identificación física de propiedad del cliente en almacén, si existe.',
    ],
    indicators: [
      'Tiempo promedio de respuesta a consultas (horas).',
      'Quejas por cada 1,000 pedidos.',
      'Índice de satisfacción del cliente (% de respuestas satisfechas o puntaje promedio).',
    ],
    acceptableEvidence: [
      'CRM con historial de pedido, cambio de cantidad confirmado por correo y queja cerrada con nota de crédito.',
      'Comunicado enviado a cadenas de autoservicio sobre retraso aduanal con fecha estimada de reabasto y producto sustituto ofrecido.',
    ],
    commonGaps: [
      'Cambios de pedido acordados por teléfono sin registro ni confirmación.',
      'Solo se recaba retroalimentación cuando hay quejas; no hay medición proactiva.',
      'No se definieron acciones de contingencia con clientes para los que son críticas.',
    ],
    possibleNonconformities: [
      'Quejas de clientes no registradas ni atendidas.',
      'Propiedad del cliente (tarimas, mercancía en consigna) sin control ni identificación.',
      'Información entregada al cliente contradice la ficha técnica vigente del producto.',
    ],
    suggestedEvidence: [
      'Catálogo y fichas técnicas.',
      'Procedimiento de atención a clientes.',
      'Registro de quejas.',
      'Encuestas de satisfacción.',
      'Confirmaciones de pedido y de cambios.',
      'Plan de contingencia comunicado a clientes.',
      'Inventario de propiedad del cliente.',
    ],
    auditQuestions: [
      '¿Por qué canales reciben pedidos y cambios, y cómo aseguran que el cambio llegue al almacén?',
      'Muéstreme una queja reciente desde su registro hasta su cierre.',
      '¿Cómo obtienen retroalimentación de clientes que no se quejan?',
      '¿Qué información de producto entregan al cliente y cómo se asegura que esté vigente?',
      '¿Qué acciones de contingencia tienen acordadas con clientes clave ante desabasto o retiro?',
    ],
    relatedProcesses: [
      'Comercialización y ventas',
      'Atención a clientes',
      'Devoluciones',
      'Almacenamiento',
      'Dirección',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-2-2',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.2.2',
    title: 'Determinación de los requisitos para los productos y servicios',
    position: 32,
    summary:
      'Determinar los requisitos de los productos y servicios ofrecidos, incluidos los legales, y asegurar que se puedan cumplir las declaraciones hechas.',
    requirementText:
      'Al definir los requisitos de los productos y servicios que ofrecerá, la organización asegura que estén definidos —incluidos los legales y reglamentarios aplicables y los que ella misma considere necesarios— y que pueda cumplir las declaraciones que hace sobre dichos productos y servicios.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      "Fichas técnicas de producto con especificaciones, vida útil, condiciones de almacenaje y presentación.\nMatriz de requisitos legales por producto importado (etiquetado en español, permisos de importación, NOM de etiquetado).\nSustento de declaraciones comerciales (p.ej. 'orgánico', 'sin gluten', 'entrega en 24 h') con certificados o capacidad demostrada.\nNiveles de servicio ofrecidos alineados con capacidad logística real.",
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito sanitario (NOM-251 / regulación aplicable): el etiquetado comercial y sanitario en español de alimentos preenvasados se rige por la normatividad mexicana aplicable (p.ej. NOM-051), no por ISO 9001.',
    documents: [
      'Fichas técnicas y especificaciones de producto.',
      'Matriz de requisitos legales y reglamentarios.',
      'Política comercial y de niveles de servicio.',
      'Certificados que respaldan declaraciones de producto.',
    ],
    records: [
      'Revisiones de etiquetado previas a comercialización.',
      'Certificados del proveedor extranjero que sustentan declaraciones.',
      'Registros de cumplimiento de tiempos de entrega prometidos.',
    ],
    interviews: [
      'Responsable de asuntos regulatorios o calidad: cómo identifica requisitos legales por producto.',
      'Mercadotecnia/ventas: cómo verifican que las declaraciones publicitarias se pueden sostener.',
      'Gerente logístico: cómo se definió el tiempo de entrega prometido.',
    ],
    observations: [
      'Etiquetas de productos en almacén comparadas con la ficha técnica y requisitos de etiquetado.',
      'Material comercial o sitio web con declaraciones de producto.',
    ],
    indicators: [
      'Productos con ficha técnica completa y vigente (%).',
      'Declaraciones comerciales con sustento documental (%).',
      'Cumplimiento del nivel de servicio prometido (%).',
    ],
    acceptableEvidence: [
      'Ficha técnica de aceite importado con requisitos legales de etiquetado verificados y certificado orgánico vigente del proveedor.',
      'Matriz de requisitos legales por familia de producto revisada semestralmente.',
    ],
    commonGaps: [
      'Requisitos legales identificados solo para algunos productos o sin actualización.',
      'Promesas comerciales (tiempo de entrega, disponibilidad) definidas sin consultar capacidad operativa.',
    ],
    possibleNonconformities: [
      "Se comercializa un producto con declaración ('orgánico', 'sin azúcar') sin evidencia que la respalde.",
      'Producto importado sin requisitos legales de etiquetado identificados ni cumplidos.',
    ],
    suggestedEvidence: [
      'Fichas técnicas.',
      'Matriz de requisitos legales.',
      'Certificados de proveedor (orgánico, kosher, origen).',
      'Política de niveles de servicio.',
      'Revisiones de etiquetado.',
      'Material comercial aprobado.',
    ],
    auditQuestions: [
      '¿Cómo determinan los requisitos legales aplicables a un producto antes de importarlo por primera vez?',
      'Muéstreme la ficha técnica y el respaldo de las declaraciones de este producto.',
      '¿Quién aprueba las declaraciones en catálogo, web o empaques?',
      '¿Cómo verifican que pueden cumplir el tiempo de entrega que ofrecen?',
    ],
    relatedProcesses: [
      'Comercialización y ventas',
      'Importación',
      'Compras',
      'Sistema de gestión de calidad',
      'Embarque y distribución',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-2-3-1',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.2.3.1',
    title: 'Revisión de los requisitos (generalidades)',
    position: 33,
    summary:
      'Revisar, antes de comprometerse, la capacidad de cumplir los requisitos del cliente, los no expresados, los propios y los legales, y resolver diferencias.',
    requirementText:
      'Antes de comprometerse a suministrar productos y servicios, la organización revisa su capacidad de cumplir los requisitos aplicables: los especificados por el cliente (incluidos entrega y posventa), los no expresados pero necesarios para el uso previsto cuando se conocen, los propios de la organización, los legales y reglamentarios, y las diferencias con lo expresado previamente, que deben resolverse. Cuando el cliente no entrega una declaración documentada de sus requisitos, estos se confirman antes de aceptarlos; cuando revisar formalmente cada pedido no es práctico (p. ej. ventas por internet), puede sustituirse por la revisión de la información pertinente del producto.',
    documentedInformation:
      'No exige información documentada en este inciso; la conservación de resultados se exige en 8.2.3.2.',
    expectedEvidence:
      'Revisión de contratos o pedidos de clientes institucionales antes de aceptarlos (volumen, vida útil mínima, ventana de entrega, etiquetado).\nValidación de disponibilidad de inventario y capacidad de transporte antes de confirmar pedido.\nConfirmación escrita de pedidos recibidos por teléfono o WhatsApp.\nPara venta en línea, catálogo con información vigente revisada periódicamente.',
    documents: [
      'Procedimiento de revisión de pedidos y contratos.',
      'Condiciones comerciales y acuerdos de nivel de servicio con clientes.',
      'Catálogo en línea con reglas de disponibilidad.',
    ],
    records: [
      'Pedidos con evidencia de revisión (validación de crédito, inventario, fecha compromiso).',
      'Confirmaciones de pedido enviadas al cliente.',
      'Contratos revisados y firmados.',
    ],
    interviews: [
      'Ejecutivo de ventas: qué revisa antes de confirmar un pedido especial.',
      'Planeación/almacén: cómo confirma disponibilidad y vida útil remanente.',
      'Crédito y cobranza: validación de condiciones antes de aceptar.',
    ],
    observations: [
      'Captura de un pedido y las validaciones del sistema (inventario, crédito, fecha).',
      'Resolución de un pedido con requisitos distintos a lo cotizado.',
    ],
    indicators: [
      'Pedidos aceptados que después no pudieron cumplirse (%).',
      'Pedidos modificados por error en la revisión inicial (%).',
    ],
    acceptableEvidence: [
      'Contrato con cadena de autoservicio revisado por ventas, calidad y logística, con vida útil mínima de recepción confirmada.',
      'Pedido telefónico confirmado por correo al cliente con cantidades, precio y fecha de entrega antes de surtirlo.',
    ],
    commonGaps: [
      'La revisión se limita a precio y crédito, sin validar vida útil, etiquetado o capacidad de entrega.',
      'Requisitos no expresados pero conocidos (p.ej. cadena de frío en tienda) no se consideran.',
    ],
    possibleNonconformities: [
      'Se acepta un pedido con requisitos distintos a la cotización sin resolver la diferencia.',
      'Se confirman pedidos sin verificar la capacidad de cumplirlos, generando incumplimientos recurrentes.',
    ],
    suggestedEvidence: [
      'Procedimiento de revisión de pedidos.',
      'Contratos y condiciones comerciales.',
      'Pedidos con validación de inventario y crédito.',
      'Confirmaciones de pedido.',
      'Cotizaciones comparadas con pedidos.',
      'Catálogo en línea vigente.',
    ],
    auditQuestions: [
      '¿Qué revisan antes de aceptar un pedido o contrato nuevo?',
      'Muéstreme un pedido especial y la evidencia de su revisión.',
      '¿Cómo resuelven diferencias entre la cotización y el pedido final?',
      '¿Cómo confirman los requisitos cuando el cliente pide por teléfono?',
      '¿Cómo aseguran que la información del catálogo en línea sea correcta?',
    ],
    relatedProcesses: [
      'Comercialización y ventas',
      'Atención a clientes',
      'Inventarios',
      'Embarque y distribución',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-2-3-2',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.2.3.2',
    title: 'Revisión de los requisitos (información documentada)',
    position: 34,
    summary:
      'Conservar información documentada de los resultados de la revisión de requisitos y de cualquier requisito nuevo.',
    requirementText:
      'Cuando corresponde, la organización conserva información documentada sobre los resultados de la revisión de los requisitos y sobre cualquier requisito nuevo para los productos y servicios.',
    documentedInformation:
      'Conservar: resultados de la revisión de requisitos y cualquier requisito nuevo para los productos y servicios.',
    expectedEvidence:
      'Pedidos en ERP con estatus de revisión y usuario que aprobó.\nContratos con anotaciones o minutas de revisión.\nRegistro de requisitos nuevos de clientes (p.ej. nueva etiqueta de lote, cita en CEDIS, vida útil mínima).',
    documents: [
      'Formato o flujo de revisión de pedidos/contratos.',
      'Fichas de requisitos especiales por cliente.',
    ],
    records: [
      'Historial de pedidos con aprobaciones.',
      'Minutas de revisión de contratos.',
      'Correos de confirmación de requisitos nuevos.',
    ],
    interviews: [
      'Ventas: dónde queda registrada la revisión de un pedido.',
      'Atención a clientes: cómo se registra un requisito nuevo solicitado por un cliente.',
    ],
    observations: [
      'Consulta en ERP de un pedido y su rastro de aprobación.',
      'Ficha de requisitos del cliente disponible para surtido y embarque.',
    ],
    indicators: [
      'Pedidos con evidencia de revisión (%).',
      'Requisitos nuevos de clientes registrados y comunicados (%).',
    ],
    acceptableEvidence: [
      'Pedido en ERP con bitácora de validación de crédito, inventario y fecha compromiso, más correo de confirmación.',
      'Ficha de requisitos del cliente actualizada con nueva ventana de recepción en CEDIS.',
    ],
    commonGaps: [
      'La revisión se hace pero no queda evidencia rastreable.',
      'Requisitos nuevos se conocen solo por el vendedor, sin registro.',
    ],
    possibleNonconformities: [
      'No hay evidencia de revisión de contratos con clientes clave.',
      'Un requisito nuevo del cliente no se registró y causó rechazo en la entrega.',
    ],
    suggestedEvidence: [
      'Historial de pedidos en ERP.',
      'Contratos firmados con minutas de revisión.',
      'Correos de confirmación de pedido.',
      'Fichas de requisitos por cliente.',
      'Bitácora de requisitos nuevos.',
    ],
    auditQuestions: [
      '¿Dónde conservan la evidencia de la revisión de este pedido?',
      'Muéstreme cómo registran un requisito nuevo de un cliente.',
      '¿Quién tiene acceso a los requisitos especiales de cada cliente?',
      '¿Por cuánto tiempo conservan estos registros?',
    ],
    relatedProcesses: [
      'Comercialización y ventas',
      'Atención a clientes',
      'Tecnologías de información',
      'Sistema de gestión de calidad',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-2-4',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.2.4',
    title: 'Cambios en los requisitos para los productos y servicios',
    position: 35,
    summary:
      'Ante cambios de requisitos, actualizar la información documentada pertinente y asegurar que el personal involucrado los conozca.',
    requirementText:
      'Cuando cambian los requisitos de los productos y servicios, la organización se asegura de modificar la información documentada pertinente y de que las personas involucradas conozcan los requisitos modificados.',
    documentedInformation:
      'No exige información documentada específica; implica actualizar la información documentada pertinente afectada por el cambio (7.5.1 b).',
    expectedEvidence:
      'Pedidos modificados en ERP con versión actualizada y notificación automática a almacén y embarques.\nFichas técnicas actualizadas cuando el proveedor cambia presentación o especificación.\nComunicación a surtido y distribución de cambios en fecha, cantidad o dirección de entrega.',
    documents: [
      'Procedimiento de modificación de pedidos.',
      'Control de versiones de fichas técnicas y contratos.',
    ],
    records: [
      'Historial de cambios de pedidos.',
      'Notificaciones de cambio a áreas involucradas.',
      'Adendas de contrato.',
    ],
    interviews: [
      'Ventas: cómo comunica un cambio de pedido ya en surtido.',
      'Almacén: cómo se entera de un cambio y qué hace con lo ya surtido.',
      'Calidad: cómo actualiza fichas cuando cambia la especificación del proveedor.',
    ],
    observations: [
      'Lista de surtido vigente contra pedido modificado.',
      'Tablero o sistema de avisos de cambios a almacén.',
    ],
    indicators: [
      'Entregas erróneas por cambios no comunicados (número/mes).',
      'Tiempo de actualización de fichas técnicas tras cambio (días).',
    ],
    acceptableEvidence: [
      'Pedido con cambio de cantidad registrado en ERP, reimpresión de orden de surtido y confirmación del supervisor de almacén.',
      'Adenda de contrato por nuevo precio y presentación, con ficha técnica versión 3 distribuida a ventas.',
    ],
    commonGaps: [
      'Cambios se comunican por teléfono sin actualizar el sistema.',
      'Fichas técnicas no se actualizan al cambiar el proveedor la presentación.',
    ],
    possibleNonconformities: [
      'Se embarca un pedido con la versión anterior tras un cambio aceptado por el cliente.',
      'Documentos de producto obsoletos siguen en uso después de un cambio de especificación.',
    ],
    suggestedEvidence: [
      'Historial de cambios de pedido.',
      'Adendas de contrato.',
      'Fichas técnicas versionadas.',
      'Avisos de cambio a almacén.',
      'Confirmaciones al cliente.',
    ],
    auditQuestions: [
      'Muéstreme un pedido que cambió después de capturado y cómo se comunicó al almacén.',
      '¿Cómo se aseguran de que nadie trabaje con la versión anterior?',
      '¿Qué pasa si el cambio llega cuando el pedido ya está en ruta?',
      '¿Cómo actualizan la información cuando el proveedor cambia la especificación?',
    ],
    relatedProcesses: [
      'Comercialización y ventas',
      'Atención a clientes',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-3-1',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.3.1',
    title: 'Generalidades',
    position: 36,
    summary:
      'Establecer, implementar y mantener un proceso de diseño y desarrollo adecuado para la provisión posterior de productos y servicios.',
    requirementText:
      'La organización establece, implementa y mantiene un proceso de diseño y desarrollo apropiado que asegure la posterior provisión de sus productos y servicios.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b). Si no aplica, la justificación debe constar en el alcance (4.3).',
    expectedEvidence:
      'Proceso documentado para desarrollar productos de marca propia, etiquetas, empaques o servicios logísticos a la medida.\nJustificación de no aplicabilidad en el alcance del SGC, si corresponde.\nProyectos de desarrollo recientes con etapas y controles evidentes.',
    applicabilityRule:
      'Aplicable cuando la organización realiza diseño y desarrollo de productos o servicios. Si no lo realiza, el requisito puede marcarse como «No aplica» con justificación registrada en el alcance del SGC (4.3); nunca se marca No aplica de forma automática: la exclusión es una decisión humana documentada.',
    documents: [
      'Procedimiento de diseño y desarrollo.',
      'Declaración de alcance con aplicabilidad de 8.3 (4.3).',
    ],
    records: ['Expedientes de proyectos de desarrollo.', 'Registros de aprobación de lanzamiento.'],
    interviews: [
      'Dirección: qué actividades de diseño realiza la empresa (marca propia, empaque, servicios).',
      'Mercadotecnia/comercial: cómo se desarrolla un producto de marca propia o servicio especial.',
    ],
    observations: [
      'Productos de marca propia en almacén y su expediente de desarrollo.',
      'Servicios a la medida en operación (kits, maquila de etiquetado, entregas programadas).',
    ],
    indicators: [
      'Proyectos de desarrollo concluidos en tiempo (%).',
      'Lanzamientos sin reclamaciones en primeros 90 días (%).',
    ],
    acceptableEvidence: [
      'Procedimiento que define etapas de desarrollo de marca propia desde brief hasta lanzamiento.',
      "Alcance documentado (4.3): 'No aplica 8.3: la empresa comercializa productos terminados de marca del fabricante, sin definir fórmulas, etiquetas, empaques ni servicios personalizados; no afecta la conformidad ni la satisfacción del cliente'.",
    ],
    commonGaps: [
      'Para un importador/distribuidor sin diseño, la exclusión de 8.3 solo se justifica si no crea ni especifica productos; NO se justifica si desarrolla marca propia, etiquetado, empaques o servicios logísticos a la medida.',
      'Proceso existe en papel pero los desarrollos se hacen de manera informal.',
    ],
    possibleNonconformities: [
      'Se excluye 8.3 pero la empresa desarrolla marca propia, etiquetas o empaques.',
      'No existe proceso para desarrollos que la organización sí realiza.',
    ],
    suggestedEvidence: [
      'Procedimiento de diseño y desarrollo.',
      'Alcance del SGC con justificación de aplicabilidad.',
      'Expedientes de proyectos de marca propia.',
      'Brief de desarrollo de etiqueta o empaque.',
      'Propuesta técnica de servicio logístico a la medida.',
    ],
    auditQuestions: [
      '¿La empresa desarrolla productos, etiquetas, empaques o servicios propios?',
      '¿Cómo está definido el proceso de desarrollo y quién lo dirige?',
      'Muéstreme el último proyecto de desarrollo concluido.',
      'Si excluyen 8.3, ¿cómo lo justifican en el alcance?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Comercialización y ventas',
      'Compras',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-3-2',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.3.2',
    title: 'Planificación del diseño y desarrollo',
    position: 37,
    summary:
      'Planificar las etapas y controles del diseño y desarrollo considerando complejidad, revisiones, verificación/validación, responsabilidades, recursos, interfaces, participación de clientes y documentación.',
    requirementText:
      'Al planificar el diseño y desarrollo, la organización considera la naturaleza, duración y complejidad de las actividades; las etapas y revisiones requeridas; las actividades de verificación y validación; las responsabilidades y autoridades; las necesidades de recursos internos y externos; el control de las interfaces entre los participantes; la necesidad de involucrar a clientes y usuarios; los requisitos para la provisión posterior; el nivel de control esperado por clientes y otras partes interesadas; y la información documentada necesaria para demostrar el cumplimiento de los requisitos de diseño y desarrollo.',
    documentedInformation:
      'No exige información documentada específica de forma explícita; debe considerarse la necesaria para demostrar el cumplimiento de requisitos de diseño (inciso j).',
    expectedEvidence:
      'Plan de proyecto de marca propia con etapas, fechas, revisiones, verificaciones y validaciones.\nMatriz de responsabilidades entre compras, calidad, mercadotecnia y proveedor maquilador.\nParticipación del cliente en aprobación de arte o servicio a la medida.',
    applicabilityRule:
      'Aplicable cuando la organización realiza diseño y desarrollo de productos o servicios. Si no lo realiza, el requisito puede marcarse como «No aplica» con justificación registrada en el alcance del SGC (4.3); nunca se marca No aplica de forma automática: la exclusión es una decisión humana documentada.',
    documents: ['Plan de proyecto o cronograma.', 'Matriz RACI del proyecto.'],
    records: [
      'Minutas de arranque y de revisión por etapa.',
      'Presupuesto y asignación de recursos.',
    ],
    interviews: [
      'Líder de proyecto: cómo definió etapas y revisiones.',
      'Compras: cómo interactúa con el maquilador extranjero.',
      'Cliente interno o externo: su participación en aprobaciones.',
    ],
    observations: [
      'Tablero o cronograma de proyectos activos.',
      'Reuniones de seguimiento de proyecto.',
    ],
    indicators: [
      'Cumplimiento de hitos del plan (%).',
      'Desviación de presupuesto del proyecto (%).',
    ],
    acceptableEvidence: [
      'Cronograma de desarrollo de nueva línea de marca propia con revisiones en arte, muestra y primer embarque, y responsables asignados.',
      "Alcance documentado (4.3): 'No aplica 8.3: la empresa comercializa productos terminados de marca del fabricante, sin definir fórmulas, etiquetas, empaques ni servicios personalizados; no afecta la conformidad ni la satisfacción del cliente'.",
    ],
    commonGaps: [
      'Para un importador/distribuidor sin diseño, la exclusión de 8.3 solo se justifica si no crea ni especifica productos; NO se justifica si desarrolla marca propia, etiquetado, empaques o servicios logísticos a la medida.',
      'Planes sin verificación y validación definidas.',
      'No se consideran interfaces con maquilador, agente aduanal o diseñador externo.',
    ],
    possibleNonconformities: [
      'Proyecto de desarrollo sin planificación de etapas ni responsables.',
      'No se definió información documentada para demostrar el cumplimiento de requisitos.',
    ],
    suggestedEvidence: [
      'Plan de proyecto.',
      'Matriz de responsabilidades.',
      'Minutas de revisión.',
      'Presupuesto del proyecto.',
      'Aprobaciones del cliente.',
      'Lista de entregables documentales.',
    ],
    auditQuestions: [
      'Muéstreme el plan del proyecto de desarrollo más reciente.',
      '¿Cómo decidieron cuántas revisiones y validaciones hacer?',
      '¿Quién tiene autoridad para aprobar cada etapa?',
      '¿Cómo coordinan al maquilador, diseñador y agente aduanal?',
      '¿Cómo involucran al cliente en el desarrollo?',
    ],
    relatedProcesses: [
      'Dirección',
      'Comercialización y ventas',
      'Compras',
      'Importación',
      'Sistema de gestión de calidad',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-3-3',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.3.3',
    title: 'Entradas para el diseño y desarrollo',
    position: 38,
    summary:
      'Determinar las entradas esenciales del diseño (funcionales, históricas, legales, normativas y consecuencias de fallo), completas y sin ambigüedades, y documentarlas.',
    requirementText:
      'La organización determina los requisitos esenciales para los tipos de productos y servicios a diseñar, considerando los requisitos funcionales y de desempeño, la información de diseños previos similares, los requisitos legales y reglamentarios, las normas o códigos que se ha comprometido a aplicar y las posibles consecuencias de fallo. Las entradas deben ser adecuadas, completas y sin ambigüedades, resolviendo las contradicciones, y se conserva información documentada sobre ellas.',
    documentedInformation:
      'Conservar: información documentada sobre las entradas del diseño y desarrollo.',
    expectedEvidence:
      'Brief de producto de marca propia con especificaciones, vida útil, presentación, mercado objetivo y requisitos legales de etiquetado.\nLecciones aprendidas de lanzamientos previos incorporadas.\nAnálisis de consecuencias de falla (p.ej. etiqueta errónea, empaque que no resiste transporte).',
    applicabilityRule:
      'Aplicable cuando la organización realiza diseño y desarrollo de productos o servicios. Si no lo realiza, el requisito puede marcarse como «No aplica» con justificación registrada en el alcance del SGC (4.3); nunca se marca No aplica de forma automática: la exclusión es una decisión humana documentada.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito de inocuidad (ISO 22000/FSSC/HACCP, no ISO 9001): en desarrollos de alimentos de marca propia pueden aplicar requisitos de inocuidad del maquilador que se gestionan fuera de ISO 9001.',
    documents: [
      'Brief o especificación de entradas.',
      'Matriz de requisitos legales aplicables al desarrollo.',
    ],
    records: [
      'Entradas aprobadas y firmadas.',
      'Registros de resolución de entradas contradictorias.',
    ],
    interviews: [
      'Líder de proyecto: de dónde obtuvo las entradas y cómo resolvió conflictos.',
      'Calidad/regulatorio: qué requisitos legales se incluyeron.',
    ],
    observations: [
      'Expediente del proyecto con entradas completas y versionadas.',
      'Reunión de arranque de proyecto donde se revisan y aprueban las entradas.',
    ],
    indicators: ['Cambios de diseño originados por entradas incompletas (número por proyecto).'],
    acceptableEvidence: [
      'Brief de etiqueta de marca propia con información regulatoria, dimensiones, idioma, código de barras y requisitos del cliente, aprobado por calidad y comercial.',
      "Alcance documentado (4.3): 'No aplica 8.3: la empresa comercializa productos terminados de marca del fabricante, sin definir fórmulas, etiquetas, empaques ni servicios personalizados; no afecta la conformidad ni la satisfacción del cliente'.",
    ],
    commonGaps: [
      'Para un importador/distribuidor sin diseño, la exclusión de 8.3 solo se justifica si no crea ni especifica productos; NO se justifica si desarrolla marca propia, etiquetado, empaques o servicios logísticos a la medida.',
      "Entradas ambiguas (p.ej. 'empaque resistente') sin criterios medibles.",
      'No se consideran quejas o fallas de desarrollos anteriores.',
    ],
    possibleNonconformities: [
      'No se conserva información documentada de las entradas.',
      'Entradas omiten requisitos legales aplicables al producto o etiqueta.',
    ],
    suggestedEvidence: [
      'Brief de desarrollo.',
      'Especificación de producto.',
      'Matriz legal.',
      'Lecciones aprendidas.',
      'Análisis de modos de falla.',
      'Minutas de resolución de conflictos.',
    ],
    auditQuestions: [
      '¿Cuáles fueron las entradas del último desarrollo y dónde constan?',
      '¿Cómo incorporaron requisitos legales y del cliente?',
      '¿Qué hicieron cuando dos requisitos se contradecían?',
      '¿Qué aprendizajes de desarrollos anteriores usaron?',
    ],
    relatedProcesses: [
      'Comercialización y ventas',
      'Compras',
      'Importación',
      'Sistema de gestión de calidad',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-3-4',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.3.4',
    title: 'Controles del diseño y desarrollo',
    position: 39,
    summary:
      'Aplicar controles de diseño (resultados definidos, revisiones, verificaciones, validaciones, acciones sobre problemas) y conservar su información documentada.',
    requirementText:
      'La organización aplica controles al diseño y desarrollo para asegurar que se definan los resultados a lograr, se realicen revisiones de la capacidad de los resultados para cumplir los requisitos, se verifiquen las salidas contra las entradas, se validen los productos y servicios resultantes frente a su uso previsto y se tomen acciones sobre los problemas detectados, conservando información documentada de estas actividades. Revisión, verificación y validación tienen propósitos distintos y pueden realizarse por separado o combinadas.',
    documentedInformation:
      'Conservar: información documentada de revisiones, verificaciones, validaciones y acciones tomadas (inciso f).',
    expectedEvidence:
      'Minutas de revisión de etapa con decisiones y acciones.\nVerificación de arte de etiqueta contra brief y requisitos legales (lista de verificación firmada).\nValidación de empaque con prueba de transporte o piloto de servicio con cliente real.\nSeguimiento de acciones sobre problemas detectados.',
    applicabilityRule:
      'Aplicable cuando la organización realiza diseño y desarrollo de productos o servicios. Si no lo realiza, el requisito puede marcarse como «No aplica» con justificación registrada en el alcance del SGC (4.3); nunca se marca No aplica de forma automática: la exclusión es una decisión humana documentada.',
    documents: [
      'Procedimiento de diseño con criterios de revisión, verificación y validación.',
      'Listas de verificación de arte y empaque.',
    ],
    records: [
      'Minutas de revisión.',
      'Registros de verificación.',
      'Reportes de validación (prueba piloto, prueba de transporte).',
      'Registro de acciones.',
    ],
    interviews: [
      'Líder de proyecto: cómo distingue verificación de validación.',
      'Calidad: qué criterios usó para aprobar la muestra.',
      'Cliente o usuario: cómo participó en la validación.',
    ],
    observations: [
      'Muestra aprobada o prueba piloto documentada.',
      'Seguimiento de acciones abiertas del proyecto.',
    ],
    indicators: [
      'Problemas detectados antes de lanzamiento vs después (%).',
      'Proyectos con validación completa antes de lanzamiento (%).',
    ],
    acceptableEvidence: [
      'Arte de etiqueta verificado con lista de chequeo contra brief y regulación, y validación de primer lote en anaquel del cliente sin observaciones.',
      "Alcance documentado (4.3): 'No aplica 8.3: la empresa comercializa productos terminados de marca del fabricante, sin definir fórmulas, etiquetas, empaques ni servicios personalizados; no afecta la conformidad ni la satisfacción del cliente'.",
    ],
    commonGaps: [
      'Para un importador/distribuidor sin diseño, la exclusión de 8.3 solo se justifica si no crea ni especifica productos; NO se justifica si desarrolla marca propia, etiquetado, empaques o servicios logísticos a la medida.',
      'Verificación y validación se confunden o se hacen solo una.',
      'Acciones de revisiones sin seguimiento ni cierre.',
    ],
    possibleNonconformities: [
      'Lanzamiento sin validación del producto o servicio para su uso previsto.',
      'No se conserva evidencia de revisiones, verificaciones o validaciones.',
    ],
    suggestedEvidence: [
      'Minutas de revisión.',
      'Checklist de verificación de arte.',
      'Reporte de prueba de transporte.',
      'Informe de piloto de servicio.',
      'Aprobación de muestra.',
      'Registro de acciones.',
    ],
    auditQuestions: [
      '¿Qué revisiones se hicieron en el último desarrollo y qué decidieron?',
      'Muéstreme la verificación del arte contra las entradas.',
      '¿Cómo validaron que el producto o servicio funciona en su uso real?',
      '¿Qué problemas detectaron y cómo los cerraron?',
    ],
    relatedProcesses: [
      'Comercialización y ventas',
      'Compras',
      'Inspección y liberación',
      'Sistema de gestión de calidad',
      'Embarque y distribución',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-3-5',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.3.5',
    title: 'Salidas del diseño y desarrollo',
    position: 40,
    summary:
      'Asegurar que las salidas del diseño cumplan las entradas, sirvan a los procesos posteriores, incluyan criterios de seguimiento/aceptación y características esenciales, y documentarlas.',
    requirementText:
      'La organización asegura que las salidas del diseño y desarrollo cumplan los requisitos de las entradas, sean adecuadas para los procesos posteriores de provisión, incluyan o referencien requisitos de seguimiento y medición y, cuando corresponda, criterios de aceptación, y especifiquen las características esenciales para el propósito previsto y para una provisión segura y correcta, conservando la información documentada correspondiente.',
    documentedInformation:
      'Conservar: información documentada sobre las salidas del diseño y desarrollo.',
    expectedEvidence:
      'Especificación final de producto de marca propia con criterios de aceptación para recepción.\nArte final aprobado, especificación de empaque y paletizado.\nProcedimiento del servicio logístico a la medida con parámetros de control.',
    applicabilityRule:
      'Aplicable cuando la organización realiza diseño y desarrollo de productos o servicios. Si no lo realiza, el requisito puede marcarse como «No aplica» con justificación registrada en el alcance del SGC (4.3); nunca se marca No aplica de forma automática: la exclusión es una decisión humana documentada.',
    documents: [
      'Especificación final de producto o servicio.',
      'Arte y planos de empaque aprobados.',
    ],
    records: [
      'Aprobación formal de salidas.',
      'Liberación del expediente a compras, calidad y almacén.',
    ],
    interviews: [
      'Calidad: cómo usa la especificación para liberar lotes de marca propia.',
      'Almacén: si conoce los requisitos de manejo definidos en el desarrollo.',
    ],
    observations: [
      'Criterios de aceptación de marca propia aplicados en andén.',
      'Empaque y etiqueta en almacén iguales al arte aprobado.',
    ],
    indicators: [
      'Rechazos en recepción de marca propia atribuibles a especificación deficiente (%).',
    ],
    acceptableEvidence: [
      'Especificación de producto versión aprobada con criterios de aceptación, usada en inspección de recepción del primer embarque.',
      "Alcance documentado (4.3): 'No aplica 8.3: la empresa comercializa productos terminados de marca del fabricante, sin definir fórmulas, etiquetas, empaques ni servicios personalizados; no afecta la conformidad ni la satisfacción del cliente'.",
    ],
    commonGaps: [
      'Para un importador/distribuidor sin diseño, la exclusión de 8.3 solo se justifica si no crea ni especifica productos; NO se justifica si desarrolla marca propia, etiquetado, empaques o servicios logísticos a la medida.',
      'Salidas sin criterios de aceptación medibles.',
      'Características esenciales de manejo (estiba máxima, temperatura) no especificadas.',
    ],
    possibleNonconformities: [
      'No se conserva información de las salidas aprobadas.',
      'Salidas no cumplen las entradas y se liberan a producción del maquilador.',
    ],
    suggestedEvidence: [
      'Especificación final.',
      'Arte final aprobado.',
      'Especificación de empaque y paletizado.',
      'Criterios de aceptación.',
      'Procedimiento de servicio a la medida.',
      'Acta de liberación del desarrollo.',
    ],
    auditQuestions: [
      'Muéstreme las salidas aprobadas del último desarrollo.',
      '¿Cómo comprobaron que cumplen las entradas?',
      '¿Qué criterios de aceptación definieron para recibir el producto?',
      '¿Cómo llegan estas salidas a compras, almacén y calidad?',
    ],
    relatedProcesses: [
      'Compras',
      'Recepción de mercancías',
      'Inspección y liberación',
      'Almacenamiento',
      'Comercialización y ventas',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-3-6',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.3.6',
    title: 'Cambios del diseño y desarrollo',
    position: 41,
    summary:
      'Identificar, revisar y controlar los cambios del diseño para evitar impactos adversos en la conformidad, y conservar su información documentada.',
    requirementText:
      'La organización identifica, revisa y controla los cambios realizados durante o después del diseño y desarrollo en la medida necesaria para evitar impactos adversos en la conformidad, y conserva información documentada sobre los cambios, los resultados de las revisiones, su autorización y las acciones tomadas para prevenir efectos adversos.',
    documentedInformation:
      'Conservar: información documentada sobre cambios de diseño y desarrollo, resultados de revisiones, autorización de cambios y acciones para prevenir impactos adversos.',
    expectedEvidence:
      'Solicitud de cambio de etiqueta o empaque de marca propia con análisis de impacto y aprobación.\nControl de versiones de arte con retiro de versiones anteriores del maquilador.\nPlan de transición (agotar inventario anterior, fecha de corte por lote).',
    applicabilityRule:
      'Aplicable cuando la organización realiza diseño y desarrollo de productos o servicios. Si no lo realiza, el requisito puede marcarse como «No aplica» con justificación registrada en el alcance del SGC (4.3); nunca se marca No aplica de forma automática: la exclusión es una decisión humana documentada.',
    documents: [
      'Procedimiento de control de cambios de diseño.',
      'Registro de versiones de especificaciones y arte.',
    ],
    records: [
      'Solicitudes de cambio aprobadas.',
      'Revisiones de impacto.',
      'Comunicación del cambio al maquilador y áreas internas.',
    ],
    interviews: [
      'Líder de proyecto: cómo controla un cambio después del lanzamiento.',
      'Compras: cómo asegura que el maquilador use la versión vigente.',
    ],
    observations: [
      'Inventario con versión nueva y anterior identificadas por lote.',
      'Arte vigente en expediente del proveedor.',
    ],
    indicators: [
      'Cambios implementados sin incidentes (%).',
      'Tiempo de implementación de cambios (días).',
    ],
    acceptableEvidence: [
      'Solicitud de cambio de etiqueta por actualización regulatoria con análisis de impacto, aprobación, fecha de corte por lote y confirmación del maquilador.',
      "Alcance documentado (4.3): 'No aplica 8.3: la empresa comercializa productos terminados de marca del fabricante, sin definir fórmulas, etiquetas, empaques ni servicios personalizados; no afecta la conformidad ni la satisfacción del cliente'.",
    ],
    commonGaps: [
      'Para un importador/distribuidor sin diseño, la exclusión de 8.3 solo se justifica si no crea ni especifica productos; NO se justifica si desarrolla marca propia, etiquetado, empaques o servicios logísticos a la medida.',
      'Cambios aprobados sin analizar impacto en inventario existente.',
      'Maquilador no confirma uso de versión nueva.',
    ],
    possibleNonconformities: [
      'Cambio de especificación o arte sin autorización documentada.',
      'Producto con versión obsoleta embarcado sin evaluación del impacto.',
    ],
    suggestedEvidence: [
      'Solicitudes de cambio.',
      'Análisis de impacto.',
      'Autorizaciones.',
      'Control de versiones.',
      'Comunicación al maquilador.',
      'Plan de transición de inventario.',
    ],
    auditQuestions: [
      'Muéstreme un cambio reciente a un producto o servicio desarrollado por la empresa.',
      '¿Quién autorizó el cambio y con base en qué revisión?',
      '¿Qué hicieron con el inventario de la versión anterior?',
      '¿Cómo aseguran que el proveedor aplique la versión nueva?',
    ],
    relatedProcesses: [
      'Comercialización y ventas',
      'Compras',
      'Importación',
      'Inventarios',
      'Sistema de gestión de calidad',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-4-1',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.4.1',
    title: 'Generalidades',
    position: 42,
    summary:
      'Asegurar la conformidad de procesos, productos y servicios externos y definir criterios de evaluación, selección, seguimiento y reevaluación de proveedores; conservar evidencia.',
    requirementText:
      'La organización asegura que los procesos, productos y servicios suministrados externamente cumplan los requisitos y define los controles aplicables cuando se integran a sus propios productos o servicios, cuando el proveedor entrega directamente al cliente en su nombre o cuando un proceso o parte de él se externaliza. Define y aplica criterios para evaluar, seleccionar, dar seguimiento al desempeño y reevaluar a los proveedores según su capacidad de suministrar conforme a requisitos, y conserva información documentada de esas actividades y de las acciones derivadas.',
    documentedInformation:
      'Conservar: resultados de evaluación, selección, seguimiento del desempeño y reevaluación de proveedores externos, y las acciones derivadas de dichas evaluaciones.',
    expectedEvidence:
      'Padrón de proveedores aprobados que incluye fabricantes extranjeros, agentes aduanales, transportistas, almacenes externos y laboratorios, con estatus vigente.\nExpedientes de evaluación inicial con cuestionario, certificados del proveedor, muestras aprobadas y dictamen firmado de alta.\nEvaluaciones periódicas de desempeño con calificación por criterio (calidad de lotes, entregas a tiempo, documentación completa, errores de pedimento).\nAcciones derivadas de evaluaciones bajas: planes de mejora, auditorías al proveedor, suspensión o baja documentada.\nClasificación de cada proveedor según el tipo a), b) o c) y controles definidos para cada tipo.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: incluir en la evaluación la vigencia de certificados de inocuidad del fabricante y su historial de alertas sanitarias; estos criterios son de la empresa, no exigencia directa de ISO 9001.',
    documents: [
      'Procedimiento de selección, evaluación y reevaluación de proveedores externos.',
      'Matriz de criterios y ponderaciones por tipo de proveedor (producto importado, aduana, flete, almacenaje, maquila de etiquetado).',
      'Lista o padrón de proveedores aprobados con alcance autorizado.',
      'Contratos o acuerdos de nivel de servicio con transportistas, almacenes y agentes aduanales.',
    ],
    records: [
      'Evaluaciones iniciales firmadas por Compras y Calidad.',
      'Evaluaciones de desempeño trimestrales o semestrales con puntaje.',
      'Minutas de revisión con proveedores y planes de acción acordados.',
      'Registros de suspensión, condicionamiento o baja de proveedores.',
    ],
    interviews: [
      'Gerente de Compras/Importación sobre cómo se selecciona un nuevo fabricante extranjero y qué criterios lo descartarían.',
      'Responsable de Calidad sobre cómo se usan rechazos en recepción y quejas para calificar proveedores.',
      'Jefe de Logística sobre evaluación de transportistas y paqueterías que entregan directo al cliente.',
    ],
    observations: [
      'Que las órdenes de compra solo se emitan a proveedores con estatus aprobado en el ERP.',
      'Que las entregas de terceros al cliente (paquetería, almacén externo) tengan controles visibles como guías y evidencias de entrega.',
      'Que el agente aduanal usado en pedimentos recientes esté en el padrón aprobado.',
    ],
    indicators: [
      'Porcentaje de lotes recibidos conformes por proveedor = lotes aceptados / lotes recibidos x 100.',
      'Entregas a tiempo del transportista = entregas en ventana / total entregas x 100.',
      'Pedimentos con error o multa por agente aduanal (número por trimestre).',
      'Porcentaje de proveedores críticos evaluados en el periodo planificado.',
    ],
    acceptableEvidence: [
      'Expediente de un exportador de aceite de oliva con evaluación inicial, certificado de calidad, muestra aprobada y calificación trimestral de 92/100.',
      'Evaluación semestral de la línea transportista con indicadores de puntualidad y daños, y plan de acción por mermas en ruta.',
      'Registro de baja de un agente aduanal por errores recurrentes de clasificación arancelaria, con aprobación de Dirección.',
    ],
    commonGaps: [
      'Criterios de evaluación iguales para todos los proveedores sin considerar su impacto en el producto o la entrega.',
      'Evaluaciones que no usan datos reales (rechazos, quejas, retrasos) y solo reflejan percepción subjetiva.',
      'Transportistas o almacenes externos no considerados como proveedores externos del SGC.',
      'Reevaluaciones vencidas sin fecha de reprogramación.',
    ],
    possibleNonconformities: [
      'Compras de producto importado a un proveedor sin evaluación ni aprobación registrada.',
      'No existe información documentada de evaluación o reevaluación de proveedores críticos.',
      'Proveedor con desempeño deficiente registrado sin ninguna acción definida ni seguimiento.',
    ],
    suggestedEvidence: [
      'Padrón de proveedores aprobados con categoría y vigencia.',
      'Cuestionario de alta de proveedor extranjero.',
      'Matriz de evaluación de desempeño por proveedor.',
      'Informe trimestral de desempeño de transportistas.',
      'Evaluación anual de agentes aduanales.',
      'Contrato de servicio con almacén externo.',
      'Minuta de revisión de desempeño con proveedor.',
      'Registro de baja o suspensión de proveedor.',
    ],
    auditQuestions: [
      '¿Cómo determinaron qué proveedores y prestadores de servicio caen en los casos a), b) y c)?',
      'Muéstreme la evaluación inicial y la última reevaluación del proveedor extranjero con mayor volumen de compra.',
      '¿Qué pasó con el proveedor que tuvo más rechazos en recepción este año?',
      '¿Cómo evalúan a la paquetería que entrega directamente al cliente en su nombre?',
      '¿Con qué frecuencia reevalúan a los agentes aduanales y qué datos usan?',
      'Si un proveedor sale no aprobado, ¿cómo impide el sistema que se le emita una orden de compra?',
    ],
    relatedProcesses: [
      'Compras',
      'Importación',
      'Recepción de mercancías',
      'Embarque y distribución',
      'Sistema de gestión de calidad',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-4-2',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.4.2',
    title: 'Tipo y alcance del control',
    position: 43,
    summary:
      'Definir el tipo y alcance del control sobre proveedores y sus salidas para no afectar la entrega de productos conformes, manteniendo los procesos externalizados bajo el SGC.',
    requirementText:
      'La organización asegura que lo suministrado externamente no afecte su capacidad de entregar de forma coherente productos y servicios conformes: mantiene los procesos subcontratados bajo el control de su SGC, define los controles aplicables tanto al proveedor como a la salida que entrega, considera el impacto potencial de lo suministrado en el cumplimiento de requisitos del cliente y legales y la eficacia de los controles del propio proveedor, y establece la verificación u otras actividades necesarias para asegurar la conformidad.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Matriz de controles por tipo de proveedor que distingue controles al proveedor (auditoría, certificado) y controles a la salida (inspección en recepción, revisión de pedimento).\nPlan de inspección en recepción con nivel de muestreo diferenciado según riesgo y desempeño del proveedor.\nRevisión documental previa al despacho aduanal: factura, lista de empaque, certificado de análisis y etiquetado en español.\nControles sobre almacenes externos: inventarios cíclicos, reportes de temperatura, visitas de verificación.\nEvidencia de que el nivel de control se ajustó cuando un proveedor mostró fallas (inspección reforzada).',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito sanitario (NOM-251 / regulación aplicable): el etiquetado comercial en español y los permisos sanitarios de importación son obligaciones legales que conviene verificar dentro del control del inciso c)1).',
    documents: [
      'Matriz de tipo y alcance de control por proveedor o categoría de producto.',
      'Plan de inspección y muestreo en recepción.',
      'Lista de verificación documental de importación.',
      'Procedimiento de control de operaciones subcontratadas (almacén externo, maquila de etiquetado, transporte).',
    ],
    records: [
      'Registros de inspección en recepción por lote.',
      'Checklists de revisión de documentos de importación antes del pago de pedimento.',
      'Informes de visitas o auditorías a almacenes externos o maquiladores.',
      'Reportes periódicos recibidos de terceros (inventario, temperatura, entregas).',
    ],
    interviews: [
      'Responsable de Calidad sobre cómo decidió el nivel de inspección para cada proveedor.',
      'Coordinador de Importación sobre qué verifica antes de que el agente aduanal presente el pedimento.',
      'Encargado de almacén externo o su supervisor sobre los reportes que entrega y cómo se atienden desviaciones.',
    ],
    observations: [
      'Aplicación real del muestreo del plan de inspección en andén para un lote importado.',
      'Revisión del etiquetado en español y datos de lote antes de liberar un embarque importado.',
      'Controles de la organización sobre inventario que resguarda un almacén externo (conteos, reportes).',
    ],
    indicators: [
      'Porcentaje de lotes inspeccionados conforme al plan = lotes inspeccionados según plan / lotes recibidos x 100.',
      'Diferencias de inventario en almacén externo (% de piezas o valor).',
      'Número de rechazos en frontera o retenciones aduanales por documentación incompleta.',
    ],
    acceptableEvidence: [
      'Matriz donde el proveedor nacional con historial limpio tiene inspección reducida y el importador nuevo tiene inspección al 100% de lotes durante tres embarques.',
      'Checklist de importación firmado que verifica certificado de análisis, lote y caducidad contra factura antes del despacho.',
      'Reporte mensual del almacén externo con conciliación de inventario revisada y firmada por Inventarios.',
    ],
    commonGaps: [
      'Controles definidos solo para producto y ninguno para servicios de transporte o aduana.',
      'Nivel de inspección fijo que no se ajusta con el desempeño o el riesgo del proveedor.',
      'Confianza total en el certificado del proveedor sin verificación alguna de su confiabilidad.',
      'Proceso subcontratado sin responsable interno asignado para su control.',
    ],
    possibleNonconformities: [
      'Proceso subcontratado (almacén externo, re-etiquetado) sin ningún control definido por la organización.',
      'Producto importado liberado sin realizar las verificaciones que la propia organización definió.',
      'No se definieron actividades de verificación para productos que se entregan directamente al cliente por un tercero.',
    ],
    suggestedEvidence: [
      'Matriz de tipo y alcance de control por proveedor.',
      'Plan de muestreo en recepción por nivel de riesgo.',
      'Checklist de revisión documental de importación.',
      'Informe de visita a almacén externo.',
      'Conciliación mensual de inventario en almacén externo.',
      'Registro de inspección reforzada por historial de fallas.',
      'Acuerdo de calidad con maquilador de etiquetado.',
    ],
    auditQuestions: [
      '¿Qué controles aplican al proveedor y cuáles a la mercancía que entrega? Muéstreme un ejemplo de cada uno.',
      '¿Cómo consideraron el impacto en requisitos legales, como el etiquetado en español, al definir controles de importación?',
      '¿Cómo se asegura que el almacén externo opera bajo su sistema de gestión de la calidad?',
      '¿Cuándo fue la última vez que cambiaron el nivel de inspección de un proveedor y por qué?',
      'En el andén: ¿qué revisa usted en un lote importado antes de darle entrada?',
    ],
    relatedProcesses: [
      'Compras',
      'Importación',
      'Recepción de mercancías',
      'Inspección y liberación',
      'Almacenamiento',
      'Embarque y distribución',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-4-3',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.4.3',
    title: 'Información para los proveedores externos',
    position: 44,
    summary:
      'Comunicar a los proveedores externos requisitos adecuados sobre procesos/productos, aprobaciones, competencia, interacción, control del desempeño y actividades de verificación.',
    requirementText:
      'Tras confirmar que sus requisitos son adecuados, la organización los comunica a los proveedores externos: los procesos, productos y servicios a suministrar; las aprobaciones de productos y servicios, métodos, procesos, equipos y liberación; la competencia y calificaciones requeridas; la forma de interacción con la organización; el control y seguimiento de su desempeño; y las actividades de verificación o validación que la organización o su cliente prevean realizar en las instalaciones del proveedor.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Órdenes de compra con especificación del producto, presentación, vida útil mínima al arribo, etiquetado y documentos requeridos por embarque.\nRevisión y aprobación interna de la orden de compra o especificación antes de enviarla al proveedor.\nAcuerdos de calidad o manuales de proveedor enviados y aceptados (acuse o firma).\nInstrucciones al agente aduanal y al transportista: documentos, horarios de andén, condiciones de carga y evidencias de entrega.\nComunicación de criterios de evaluación de desempeño y de visitas o auditorías planificadas.',
    documents: [
      'Formato de orden de compra con cláusulas de calidad.',
      'Especificación técnica de producto o ficha técnica aprobada por la organización.',
      'Manual o acuerdo de calidad para proveedores.',
      'Carta de instrucciones al agente aduanal y contrato de transporte con requisitos de servicio.',
    ],
    records: [
      'Órdenes de compra emitidas con aprobación registrada.',
      'Acuses de recibo o aceptación del acuerdo de calidad por el proveedor.',
      'Correos o comunicados de requisitos de etiquetado y documentación por embarque.',
      'Notificación al proveedor de su calificación de desempeño.',
    ],
    interviews: [
      'Comprador sobre cómo verifica que la especificación y cantidades son correctas antes de enviar la orden.',
      'Coordinador de Importación sobre qué instrucciones reciben el proveedor extranjero y el agente aduanal.',
      'Jefe de Tráfico sobre cómo se comunican a transportistas los requisitos de choferes, unidades y evidencias de entrega.',
    ],
    observations: [
      'Orden de compra reciente en el ERP con especificación y requisitos de documentación.',
      'Coherencia entre lo pedido en la orden de compra y lo que se verifica en recepción.',
      'Disponibilidad del acuerdo de calidad vigente para proveedores activos.',
    ],
    indicators: [
      'Porcentaje de embarques recibidos con documentación completa = embarques con documentos completos / total embarques x 100.',
      'Órdenes de compra corregidas después de emitidas (número por mes).',
      'Porcentaje de proveedores críticos con acuerdo de calidad firmado.',
    ],
    acceptableEvidence: [
      'Orden de compra a proveedor de España que exige certificado de análisis por lote, 70% de vida útil mínima al arribo y etiqueta en español conforme a especificación.',
      'Acuerdo de calidad firmado por la transportista con requisitos de limpieza de unidad, horario de andén y foto de evidencia de entrega.',
      'Correo al proveedor anunciando visita de verificación a su planta y los criterios que se revisarán.',
    ],
    commonGaps: [
      'Órdenes de compra que solo indican código y cantidad, sin requisitos de calidad ni documentación.',
      'Requisitos comunicados solo verbalmente al transportista o agente aduanal.',
      'No se informa al proveedor cómo será evaluado su desempeño.',
      'Especificaciones desactualizadas enviadas al proveedor.',
    ],
    possibleNonconformities: [
      'Recepción rechaza lotes por un requisito que nunca se comunicó al proveedor.',
      'Órdenes de compra emitidas con errores de especificación sin revisión previa a su envío.',
      'Requisitos de liberación o documentación de embarque no comunicados a proveedores de producto importado.',
    ],
    suggestedEvidence: [
      'Orden de compra con cláusulas de calidad.',
      'Ficha técnica o especificación aprobada.',
      'Acuerdo de calidad para proveedores firmado.',
      'Instructivo para agentes aduanales.',
      'Contrato de transporte con requisitos de servicio.',
      'Carta de requisitos de etiquetado en español.',
      'Aviso de calificación de desempeño al proveedor.',
      'Programa de visitas a proveedores.',
    ],
    auditQuestions: [
      'Muéstreme una orden de compra reciente: ¿dónde están los requisitos de calidad y documentación?',
      '¿Quién revisa la orden antes de enviarla al proveedor y cómo queda evidencia?',
      '¿Cómo sabe el proveedor extranjero qué vida útil mínima debe tener el producto al llegar?',
      '¿Qué requisitos de competencia exigen a los choferes o al personal del almacén externo?',
      '¿El proveedor conoce su calificación de desempeño? ¿Cómo se la comunicaron?',
    ],
    relatedProcesses: [
      'Compras',
      'Importación',
      'Embarque y distribución',
      'Recepción de mercancías',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-5-1',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.5.1',
    title: 'Control de la producción y de la provisión del servicio',
    position: 45,
    summary:
      'Llevar a cabo la producción y provisión del servicio en condiciones controladas: información documentada, recursos de medición, seguimiento, infraestructura/ambiente, personal competente, validación de procesos, prevención de error humano y liberación/entrega.',
    requirementText:
      'La organización ejecuta la producción y la provisión del servicio (incluidas recepción, almacenamiento, surtido, embarque y entrega) en condiciones controladas: dispone de información documentada que define las características y los resultados a lograr; dispone y usa recursos de seguimiento y medición adecuados; realiza seguimiento y medición en etapas apropiadas frente a criterios de control y de aceptación; emplea infraestructura y ambiente adecuados; designa personas competentes y calificadas; valida y revalida los procesos cuya salida no puede verificarse posteriormente; aplica acciones para prevenir el error humano; y ejecuta las actividades de liberación, entrega y posteriores a la entrega.',
    documentedInformation:
      'Mantener: información documentada que define características de productos/servicios/actividades y los resultados a lograr (inciso a). Otra información la determina la organización (7.5.1 b).',
    expectedEvidence:
      'Procedimientos e instructivos de recepción, acomodo, surtido FEFO/PEPS, embarque y entrega con resultados esperados.\nBásculas, termómetros y registradores de temperatura calibrados o verificados y en uso en andén, almacén y unidades.\nPuntos de verificación: conteo y revisión en recepción, verificación de surtido, revisión de carga antes de salir.\nPersonal de montacargas, surtidores y choferes con competencia y licencias vigentes.\nMecanismos contra error humano: escaneo de códigos de barras, bloqueo de lotes en el WMS, doble verificación de pedidos.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: si se manejan productos refrigerados o congelados, definir rangos de temperatura por producto y monitoreo continuo en almacén y transporte; la exigencia de cadena de frío proviene de la ficha técnica del producto y la regulación sanitaria, no de ISO 9001.',
    documents: [
      'Instructivos de recepción, almacenamiento, surtido y embarque.',
      'Fichas técnicas de producto con condiciones de almacenamiento y vida útil.',
      'Plan de verificación de procesos (qué se mide, dónde, criterio de aceptación).',
      'Procedimiento de validación de procesos no verificables posteriormente (p. ej., mantenimiento de temperatura en tránsito, si aplica).',
    ],
    records: [
      'Registros de verificación de surtido y de carga.',
      'Registros de temperatura de almacén y unidades de reparto.',
      'Constancias de competencia y licencias de montacarguistas y choferes.',
      'Registros de validación o revalidación de rutas o empaques térmicos.',
    ],
    interviews: [
      'Jefe de Almacén sobre cómo sabe el surtidor qué lote tomar y cómo se evita surtir un lote retenido.',
      'Supervisor de Embarques sobre qué se verifica antes de cerrar y liberar la unidad.',
      'Chofer sobre qué hace si la temperatura o el producto presentan una desviación en ruta.',
    ],
    observations: [
      'Surtido real: uso de escáner, confirmación de lote y caducidad, aplicación de FEFO.',
      'Condiciones del almacén: racks, orden, limpieza, zonas identificadas y temperatura dentro de rango.',
      'Revisión de carga y sellado de unidad antes de la salida.',
      'Instructivos disponibles en el punto de uso.',
    ],
    indicators: [
      'Exactitud de surtido = pedidos surtidos sin error / pedidos surtidos x 100.',
      'Porcentaje de lecturas de temperatura fuera de rango en almacén y unidades.',
      'Entregas completas y a tiempo (OTIF) en %.',
      'Errores de surtido por cada 1,000 líneas.',
    ],
    acceptableEvidence: [
      'WMS que exige escanear lote y bloquea surtir un lote con caducidad menor a la de otro disponible (FEFO) o con estatus retenido.',
      'Registro de verificación de carga firmado por el supervisor con número de pedidos, tarimas y temperatura de caja.',
      'Estudio de validación de hieleras o empaque térmico para envíos de paquetería con revalidación anual.',
    ],
    commonGaps: [
      'Instructivos que no coinciden con lo que se hace en piso.',
      'Termómetros o básculas sin verificación ni identificación de estatus.',
      'Dependencia total de la memoria del surtidor sin controles contra error.',
      'Actividades posteriores a la entrega no definidas (recolección de evidencias, seguimiento de incidencias).',
    ],
    possibleNonconformities: [
      'Se surte y embarca producto sin verificar lote, caducidad o estatus de liberación como lo exige el procedimiento.',
      'Personal operando montacargas o conduciendo unidades sin la competencia o licencia requerida.',
      'Proceso de conservación en tránsito cuyo resultado no puede verificarse, sin validación alguna.',
    ],
    suggestedEvidence: [
      'Instructivo de surtido FEFO/PEPS.',
      'Instructivo de recepción en andén.',
      'Plan de verificación de procesos logísticos.',
      'Registro de verificación de carga.',
      'Bitácora de temperatura de almacén.',
      'Certificados de calibración de básculas y termómetros.',
      'Estudio de validación de empaque térmico.',
      'Matriz de competencias por puesto.',
      'Configuración de bloqueos en el WMS.',
    ],
    auditQuestions: [
      '¿Cómo sabe el surtidor qué lote debe tomar? Muéstreme en piso.',
      '¿Qué verificaciones se hacen antes de que una unidad salga a ruta y dónde queda el registro?',
      '¿Qué mecanismos tienen para evitar errores de surtido o embarque de lotes retenidos?',
      '¿Tienen algún proceso cuyo resultado no puedan verificar después? ¿Cómo lo validaron?',
      '¿Qué pasa si se descalibra el termómetro del almacén? ¿Cómo lo detectarían?',
      '¿Qué actividades realizan después de la entrega y quién es responsable?',
    ],
    relatedProcesses: [
      'Recepción de mercancías',
      'Almacenamiento',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
      'Entrega',
      'Mantenimiento e infraestructura',
      'Tecnologías de información',
      'Recursos humanos',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-5-2',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.5.2',
    title: 'Identificación y trazabilidad',
    position: 46,
    summary:
      'Identificar las salidas y su estado respecto al seguimiento y medición durante toda la provisión, y controlar la identificación única cuando la trazabilidad sea requisito.',
    requirementText:
      'La organización emplea medios adecuados para identificar las salidas cuando es necesario asegurar su conformidad e identifica su estado respecto a los requisitos de seguimiento y medición a lo largo de toda la provisión. Cuando la trazabilidad es un requisito, controla la identificación única de las salidas y conserva la información documentada necesaria para hacerla posible.',
    documentedInformation:
      'Conservar: la información documentada necesaria para permitir la trazabilidad, cuando esta sea un requisito.',
    expectedEvidence:
      'Etiquetas de tarima con código de producto, lote, caducidad y fecha de recepción, ligadas al pedimento o factura de compra.\nEstatus visible por ubicación o tarima: cuarentena, liberado, retenido, rechazado, devolución.\nWMS/ERP que registra lote por movimiento: recepción, ubicación, surtido, factura y remisión al cliente.\nEjercicio de trazabilidad hacia atrás y hacia adelante realizado en tiempo definido, con balance de masa.\nIdentificación de devoluciones con número de autorización y lote del cliente.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito de inocuidad (ISO 22000/FSSC/HACCP, no ISO 9001): la trazabilidad un paso atrás y un paso adelante y los simulacros de retiro son exigencias de inocuidad; la regulación sanitaria también puede exigir trazabilidad por lote.',
    documents: [
      'Procedimiento de identificación y trazabilidad.',
      'Formato de etiqueta de tarima y código de colores de estatus.',
      'Instructivo de ejercicio o simulacro de trazabilidad.',
      'Configuración de lotes y estatus en el WMS/ERP.',
    ],
    records: [
      'Registros de recepción con lote de proveedor y número de pedimento.',
      'Remisiones y facturas con lote entregado a cada cliente.',
      'Informes de ejercicios de trazabilidad con resultado y tiempo.',
      'Kardex por lote.',
    ],
    interviews: [
      'Responsable de Inventarios sobre cómo rastrea un lote desde el pedimento hasta el cliente final.',
      'Almacenista sobre cómo identifica el estatus de una tarima y qué hace si una etiqueta se pierde.',
      'Responsable de TI sobre cómo el sistema conserva el historial de lote y evita modificaciones no autorizadas.',
    ],
    observations: [
      'Tarimas en piso con etiqueta legible y estatus acorde al sistema.',
      'Zona de cuarentena o retenido separada e identificada.',
      'Producto fraccionado o re-estibado que mantiene su lote identificado.',
      'Coincidencia entre ubicación física y ubicación del lote en el sistema.',
    ],
    indicators: [
      'Tiempo para completar un rastreo de lote (horas) con meta definida.',
      'Porcentaje de balance de masa en ejercicios de trazabilidad = cantidad rastreada / cantidad recibida x 100.',
      'Porcentaje de tarimas con identificación correcta en auditorías internas de piso.',
    ],
    acceptableEvidence: [
      'Simulacro donde, con el lote de un producto importado, se identificó el pedimento, proveedor, clientes y cantidades en 2 horas con 100% de balance.',
      'Tarima retenida con etiqueta roja y estatus bloqueado en el WMS, que no aparece disponible para surtido.',
      'Factura que imprime lote y caducidad por partida entregada.',
    ],
    commonGaps: [
      'Trazabilidad solo hacia atrás, sin registro de qué lote recibió cada cliente.',
      'Estatus identificado en sistema pero no físicamente (o viceversa).',
      'Ejercicios de trazabilidad no realizados o sin balance de masa.',
      'Etiquetas manuales ilegibles o sin fecha.',
    ],
    possibleNonconformities: [
      'Imposible identificar a qué clientes se entregó un lote específico cuando la trazabilidad es requisito.',
      'Producto sin identificación de lote o de estatus mezclado con producto liberado.',
      'No se conservan registros de recepción o salida que permitan la trazabilidad.',
    ],
    suggestedEvidence: [
      'Procedimiento de identificación y trazabilidad.',
      'Etiqueta de tarima con lote y caducidad.',
      'Código de colores de estatus.',
      'Informe de simulacro de trazabilidad.',
      'Kardex por lote.',
      'Remisión o factura con lote.',
      'Registro de recepción con número de pedimento.',
      'Reporte del WMS de movimientos por lote.',
    ],
    auditQuestions: [
      'Escojamos un lote en almacén: muéstreme de qué pedimento viene y a qué clientes se ha vendido.',
      '¿Cómo se distingue en piso una tarima liberada de una en cuarentena?',
      '¿Cuándo hicieron el último ejercicio de trazabilidad? ¿Cuánto tardaron y cuál fue el balance?',
      '¿Qué pasa con la identificación cuando se desarma una tarima para surtir por caja?',
      '¿Cómo se identifican las devoluciones al llegar al almacén?',
    ],
    relatedProcesses: [
      'Recepción de mercancías',
      'Almacenamiento',
      'Inventarios',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
      'Devoluciones',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-5-3',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.5.3',
    title: 'Propiedad perteneciente a los clientes o proveedores externos',
    position: 47,
    summary:
      'Cuidar, identificar, verificar, proteger y salvaguardar la propiedad de clientes o proveedores bajo su control, e informar y documentar cualquier incidencia.',
    requirementText:
      'La organización cuida la propiedad de clientes o proveedores externos mientras está bajo su control o en uso, identificándola, verificándola, protegiéndola y salvaguardándola. Si esa propiedad se pierde, daña o resulta inadecuada, lo informa al cliente o proveedor y conserva información documentada de lo ocurrido; puede incluir materiales, componentes, herramientas, equipos, instalaciones, propiedad intelectual y datos personales.',
    documentedInformation:
      'Conservar: información documentada sobre lo ocurrido cuando la propiedad del cliente o proveedor externo se pierde, daña o resulta inadecuada, y sobre la notificación al propietario.',
    expectedEvidence:
      'Inventario identificado de propiedad ajena: tarimas retornables o contenedores del cliente, equipos en comodato, producto en consignación de proveedores.\nRegistros de entrada y salida de tarimas o contenedores retornables por cliente o proveedor.\nControles de protección de datos personales de clientes (acceso al CRM, aviso de privacidad).\nNotificaciones al propietario por pérdida o daño con registro de lo ocurrido.\nResguardo de etiquetas, artes o marcas propiedad del cliente (marca propia) con acceso controlado.',
    documents: [
      'Procedimiento de control de propiedad del cliente y del proveedor.',
      'Contratos de consignación o comodato.',
      'Aviso de privacidad y política de protección de datos personales.',
      'Listado de propiedad ajena bajo resguardo.',
    ],
    records: [
      'Control de tarimas y contenedores retornables por cliente.',
      'Actas o reportes de daño o pérdida de propiedad ajena con notificación.',
      'Inventarios periódicos de producto en consignación.',
      'Bitácoras de acceso a bases de datos de clientes.',
    ],
    interviews: [
      'Jefe de Almacén sobre qué bienes de terceros resguardan y cómo los identifican.',
      'Responsable de Ventas o Atención a Clientes sobre cómo se protegen los datos personales de clientes.',
      'Responsable de Inventarios sobre cómo se concilia el producto en consignación con el proveedor.',
    ],
    observations: [
      'Ubicación identificada de producto en consignación o mercancía del cliente separada del inventario propio.',
      'Tarimas o equipos de terceros identificados y en buen estado.',
      'Restricción de acceso a información de clientes en sistemas y archivos.',
    ],
    indicators: [
      'Pérdidas o daños de propiedad ajena por periodo (número y valor).',
      'Exactitud de inventario de consignación = diferencias / inventario conciliado x 100.',
      'Saldo de tarimas retornables no conciliado por cliente.',
    ],
    acceptableEvidence: [
      'Conciliación mensual firmada del producto en consignación de un proveedor, con diferencias explicadas.',
      'Correo al cliente notificando daño de tres contenedores retornables en maniobra, con reporte de incidente y propuesta de reposición.',
      'Archivo de artes de etiqueta de marca propia del cliente con acceso restringido al área de Compras.',
    ],
    commonGaps: [
      'La organización no ha identificado qué bienes de clientes o proveedores tiene bajo su control.',
      'Datos personales de clientes accesibles para todo el personal sin necesidad.',
      'Propiedad ajena mezclada con inventario propio sin identificación.',
      'Tarimas retornables sin control de saldos.',
    ],
    possibleNonconformities: [
      'Pérdida o daño de propiedad del cliente sin notificarle ni registrar lo ocurrido.',
      'Producto en consignación usado o vendido como propio sin control.',
      'No se protege ni resguarda propiedad ajena que se reconoce bajo control de la organización.',
    ],
    suggestedEvidence: [
      'Listado de propiedad de clientes y proveedores bajo resguardo.',
      'Control de tarimas y contenedores retornables.',
      'Contrato de consignación.',
      'Conciliación de inventario en consignación.',
      'Reporte de daño o pérdida de propiedad ajena.',
      'Notificación al propietario.',
      'Aviso de privacidad y controles de acceso a datos de clientes.',
    ],
    auditQuestions: [
      '¿Qué bienes de clientes o proveedores tienen actualmente bajo su control?',
      'Muéstreme cómo se identifican en almacén el producto en consignación y las tarimas retornables.',
      '¿Ha habido algún daño o pérdida de propiedad ajena este año? Muéstreme cómo se notificó.',
      '¿Cómo protegen los datos personales de los clientes en ventas y cobranza?',
      '¿Quién concilia el producto en consignación y con qué frecuencia?',
    ],
    relatedProcesses: [
      'Almacenamiento',
      'Inventarios',
      'Compras',
      'Comercialización y ventas',
      'Atención a clientes',
      'Devoluciones',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-5-4',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.5.4',
    title: 'Preservación',
    position: 48,
    summary:
      'Preservar las salidas durante la provisión en la medida necesaria para mantener la conformidad.',
    requirementText:
      'La organización preserva las salidas durante la provisión del servicio en la medida necesaria para asegurar la conformidad con los requisitos; la preservación puede incluir identificación, manipulación, control de la contaminación, embalaje, almacenamiento, transmisión o transporte y protección.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Condiciones de almacenamiento definidas por producto (temperatura, humedad, estiba máxima, lejos de luz directa) y registros de su cumplimiento.\nRotación FEFO/PEPS aplicada y reporte de caducidades próximas con acciones.\nInstructivos de manejo en maniobras y estiba para evitar golpes, aplastamiento o derrames.\nEmbalaje de pedidos protegido (emplayado, esquineros, hieleras si aplica) y condiciones de las unidades de reparto.\nSeparación de productos incompatibles (olores, químicos de limpieza) y control de plagas del almacén.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito sanitario (NOM-251 / regulación aplicable): el control de plagas, la limpieza de instalaciones y unidades y la separación de sustancias químicas son exigencias de buenas prácticas de higiene aplicables al almacén de alimentos.',
    documents: [
      'Instructivo de almacenamiento y estiba por familia de producto.',
      'Fichas técnicas con condiciones de conservación y vida útil.',
      'Instructivo de embalaje y carga de unidades.',
      'Procedimiento de control de caducidades y rotación.',
    ],
    records: [
      'Bitácoras de temperatura y humedad del almacén y de unidades.',
      'Reportes de producto próximo a caducar y acciones tomadas.',
      'Registros de inspección de unidades de transporte antes de cargar.',
      'Registros de mermas por daño en almacén o en ruta.',
    ],
    interviews: [
      'Jefe de Almacén sobre cómo se definieron estiba máxima y ubicación por producto.',
      'Montacarguista sobre prácticas de manejo para evitar daños.',
      'Responsable de Inventarios sobre cómo se detectan y gestionan productos cercanos a caducar.',
    ],
    observations: [
      'Estiba dentro del máximo, tarimas en buen estado, pasillos libres y producto sin contacto con el piso.',
      'Registradores de temperatura en funcionamiento y lecturas dentro de rango.',
      'Estado de las unidades al cargar: limpieza, sin olores, sin daños en caja.',
      'Separación física de productos químicos o no alimenticios.',
    ],
    indicators: [
      'Merma por daño = valor dañado / valor movido x 100.',
      'Merma por caducidad (valor o % del inventario).',
      'Inventario con vida útil menor al umbral comercial (% del inventario).',
      'Quejas por producto dañado al entregar por cada 1,000 pedidos.',
    ],
    acceptableEvidence: [
      'Reporte semanal de caducidades próximas con acciones de venta, promoción o retención y seguimiento hasta cierre.',
      'Bitácora de temperatura del almacén seco con lecturas dentro de rango y acción registrada en la única desviación del mes.',
      'Checklist de inspección de unidad firmado antes de cada carga.',
    ],
    commonGaps: [
      'Condiciones de almacenamiento no definidas para productos sensibles.',
      'Estiba excesiva o tarimas dañadas en uso.',
      'Mermas por daño o caducidad sin análisis de causas.',
      'Unidades de reparto sin revisión antes de cargar.',
    ],
    possibleNonconformities: [
      'Producto almacenado fuera de las condiciones definidas en su ficha técnica sin acción registrada.',
      'Producto caducado o dañado ubicado junto a producto disponible para venta sin identificación.',
      'Se entrega producto dañado por falta de protección definida en embalaje o transporte de forma recurrente.',
    ],
    suggestedEvidence: [
      'Instructivo de estiba y almacenamiento.',
      'Bitácora de temperatura y humedad.',
      'Reporte de caducidades próximas.',
      'Checklist de inspección de unidad.',
      'Instructivo de embalaje de pedidos.',
      'Registro de mermas por daño.',
      'Programa y reportes de control de plagas.',
    ],
    auditQuestions: [
      '¿Cómo definieron las condiciones de almacenamiento de cada producto?',
      'En recorrido: ¿cuál es la estiba máxima de esta tarima y dónde está indicada?',
      '¿Qué hacen con el producto que se acerca a su caducidad?',
      '¿Qué revisan de una unidad antes de cargarla?',
      '¿Cuáles fueron las principales causas de merma el último trimestre y qué acciones tomaron?',
    ],
    relatedProcesses: [
      'Almacenamiento',
      'Inventarios',
      'Preparación de pedidos y surtido',
      'Embarque y distribución',
      'Entrega',
      'Mantenimiento e infraestructura',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-5-5',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.5.5',
    title: 'Actividades posteriores a la entrega',
    position: 49,
    summary:
      'Cumplir los requisitos de las actividades posteriores a la entrega, definiendo su alcance según legales, consecuencias, naturaleza/uso, requisitos y retroalimentación del cliente.',
    requirementText:
      'La organización cumple los requisitos de las actividades posteriores a la entrega asociadas a sus productos y servicios, y para definir su alcance considera los requisitos legales y reglamentarios, las posibles consecuencias no deseadas, la naturaleza, uso y vida útil previstos, los requisitos y la retroalimentación del cliente. Pueden incluir garantías, obligaciones contractuales como mantenimiento y servicios complementarios como reciclaje o disposición final.',
    documentedInformation:
      'No exige información documentada específica; la organización determina la necesaria (7.5.1 b).',
    expectedEvidence:
      'Política comercial de devoluciones, cambios y notas de crédito comunicada a clientes.\nProcedimiento de atención de quejas y reclamaciones con tiempos de respuesta.\nProcedimiento de retiro de producto del mercado con lista de contactos de clientes.\nAcuerdos con clientes (cadenas o distribuidores) sobre reposición de faltantes, recolección de producto caducado o reacomodo en anaquel.\nAnálisis de retroalimentación de clientes que modifica actividades posteriores a la entrega.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito de inocuidad (ISO 22000/FSSC/HACCP, no ISO 9001): el retiro de producto potencialmente inseguro y su notificación a autoridades son exigencias de inocuidad y regulación sanitaria; en ISO 9001 se consideran vía el inciso a) y b).',
    documents: [
      'Política de devoluciones y garantías.',
      'Procedimiento de quejas y reclamaciones.',
      'Procedimiento de retiro de producto.',
      'Contratos o acuerdos comerciales con obligaciones posteriores a la entrega.',
    ],
    records: [
      'Bitácora de quejas con seguimiento y cierre.',
      'Autorizaciones de devolución y notas de crédito emitidas.',
      'Registros de simulacros o retiros de producto.',
      'Encuestas o reportes de retroalimentación de clientes.',
    ],
    interviews: [
      'Responsable de Atención a Clientes sobre cómo se atiende una queja desde que se recibe hasta su cierre.',
      'Gerente Comercial sobre obligaciones contractuales posteriores a la entrega con clientes clave.',
      'Responsable de Calidad sobre cómo se ejecutaría un retiro de producto y cuándo se probó.',
    ],
    observations: [
      'Recepción física de devoluciones y su identificación.',
      'Seguimiento de quejas abiertas en el sistema o bitácora.',
      'Disponibilidad de contactos actualizados de clientes para un retiro.',
    ],
    indicators: [
      'Tiempo promedio de cierre de quejas (días).',
      'Porcentaje de devoluciones sobre ventas (valor).',
      'Notas de crédito por causa de calidad (valor mensual).',
      'Porcentaje de quejas cerradas dentro del plazo comprometido.',
    ],
    acceptableEvidence: [
      'Queja por producto golpeado atendida en 48 horas con foto de evidencia, nota de crédito y análisis de causa con el transportista.',
      'Simulacro de retiro anual con notificación a clientes y recuperación del 98% del lote en el tiempo meta.',
      'Acuerdo con cadena comercial para recolectar producto próximo a caducar, con registro de recolecciones.',
    ],
    commonGaps: [
      'Criterios de devolución no definidos o aplicados distinto por cada vendedor.',
      'Quejas atendidas solo con nota de crédito sin análisis de causa.',
      'No se consideraron requisitos legales ni consecuencias no deseadas al definir las actividades posteriores.',
      'Contactos para retiro desactualizados.',
    ],
    possibleNonconformities: [
      'Incumplimiento de obligaciones contractuales posteriores a la entrega (reposición, recolección) sin acción.',
      'Quejas de clientes sin registro ni atención.',
      'No existe forma definida de retirar producto del mercado cuando se requiere legal o contractualmente.',
    ],
    suggestedEvidence: [
      'Política de devoluciones y garantías.',
      'Bitácora de quejas y reclamaciones.',
      'Autorización de devolución (RMA).',
      'Nota de crédito ligada a queja.',
      'Procedimiento e informe de simulacro de retiro.',
      'Directorio de contactos de clientes para retiro.',
      'Encuesta de satisfacción posventa.',
    ],
    auditQuestions: [
      '¿Qué actividades realizan después de entregar el producto al cliente?',
      'Muéstreme una queja reciente desde su registro hasta su cierre.',
      '¿Cómo consideraron requisitos legales y posibles consecuencias no deseadas al definir estas actividades?',
      '¿Cuándo probaron su procedimiento de retiro y cuál fue el resultado?',
      '¿Qué cambios han hecho a partir de la retroalimentación de los clientes?',
    ],
    relatedProcesses: [
      'Atención a clientes',
      'Devoluciones',
      'Comercialización y ventas',
      'Entrega',
      'Sistema de gestión de calidad',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-5-6',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.5.6',
    title: 'Control de los cambios',
    position: 50,
    summary:
      'Revisar y controlar los cambios en la provisión para mantener la conformidad, y documentar resultados, autorizaciones y acciones.',
    requirementText:
      'La organización revisa y controla los cambios en la producción o provisión del servicio en la medida necesaria para asegurar la conformidad continua, y conserva información documentada que describa los resultados de la revisión de los cambios, quién los autorizó y las acciones necesarias derivadas.',
    documentedInformation:
      'Conservar: resultados de la revisión de los cambios, persona(s) que autorizan el cambio y cualquier acción necesaria que surja de la revisión.',
    expectedEvidence:
      'Solicitudes de cambio revisadas y autorizadas: cambio de proveedor, transportista, almacén, layout, WMS o ruta.\nAnálisis previo del impacto del cambio en requisitos del cliente y legales (p. ej., nuevo origen que cambia etiquetado).\nAcciones derivadas: capacitación, actualización de instructivos, pruebas del sistema, aviso al cliente.\nVerificación posterior de que el cambio no afectó la conformidad (indicadores antes y después).',
    documents: [
      'Procedimiento de control de cambios operativos.',
      'Formato de solicitud y evaluación de cambio.',
      'Matriz de cambios que requieren aviso o aprobación del cliente.',
    ],
    records: [
      'Solicitudes de cambio con revisión, autorización y fecha.',
      'Registros de pruebas de usuario de cambios en el WMS/ERP.',
      'Evidencia de capacitación asociada al cambio.',
      'Seguimiento de resultados posteriores al cambio.',
    ],
    interviews: [
      'Gerente de Operaciones sobre el cambio más reciente en almacén o distribución y cómo se revisó.',
      'Responsable de TI sobre cómo se autorizan y prueban cambios en el sistema.',
      'Comprador sobre qué se evalúa al cambiar de proveedor o de origen de un producto.',
    ],
    observations: [
      'Operación de un proceso recientemente modificado conforme al nuevo instructivo.',
      'Personal conociendo el cambio y sus nuevas instrucciones.',
      'Ausencia de versiones anteriores de instructivos en el punto de uso.',
    ],
    indicators: [
      'Porcentaje de cambios con revisión y autorización previa = cambios autorizados / cambios realizados x 100.',
      'Incidencias atribuibles a cambios en los 30 días posteriores (número).',
      'Porcentaje de cambios con verificación de eficacia cerrada.',
    ],
    acceptableEvidence: [
      'Solicitud de cambio de transportista con análisis de riesgos, autorización del Gerente de Operaciones, periodo de prueba y evaluación a 60 días.',
      'Cambio de versión del WMS con pruebas documentadas, autorización de TI y Operaciones y capacitación a surtidores.',
      'Cambio de proveedor de un producto con aviso previo al cliente y aprobación de nueva ficha técnica.',
    ],
    commonGaps: [
      'Cambios hechos sin evaluar su impacto en clientes o requisitos legales.',
      'No se sabe quién autorizó el cambio.',
      'Sin verificación posterior del efecto del cambio.',
      'Documentos no actualizados después del cambio.',
    ],
    possibleNonconformities: [
      'Cambio relevante (proveedor, almacén, sistema) implementado sin revisión ni autorización registrada.',
      'No se conserva información de los resultados de la revisión del cambio.',
      'Cambio que generó producto o servicio no conforme sin acciones derivadas.',
    ],
    suggestedEvidence: [
      'Procedimiento de control de cambios.',
      'Solicitud y evaluación de cambio.',
      'Bitácora de cambios operativos.',
      'Registro de pruebas del WMS/ERP.',
      'Lista de asistencia a capacitación por cambio.',
      'Aviso de cambio al cliente.',
      'Evaluación posterior al cambio.',
    ],
    auditQuestions: [
      '¿Cuál ha sido el cambio más importante en la operación este año? Muéstreme su revisión y autorización.',
      '¿Quién puede autorizar un cambio de proveedor, transportista o almacén?',
      '¿Cómo evalúan si un cambio afecta requisitos de clientes o legales?',
      '¿Cómo verificaron que el cambio funcionó como se esperaba?',
      'En piso: ¿qué cambió recientemente en su forma de trabajar y cómo se enteró?',
    ],
    relatedProcesses: [
      'Dirección',
      'Sistema de gestión de calidad',
      'Compras',
      'Almacenamiento',
      'Embarque y distribución',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-6',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.6',
    title: 'Liberación de los productos y servicios',
    position: 51,
    summary:
      'Verificar el cumplimiento de requisitos antes de liberar; no entregar hasta completar las disposiciones salvo autorización, y documentar la liberación con trazabilidad.',
    requirementText:
      'La organización implementa las disposiciones planificadas en las etapas apropiadas para verificar que se cumplen los requisitos de los productos y servicios, y no libera al cliente hasta completarlas satisfactoriamente, salvo aprobación de una autoridad pertinente y, cuando aplique, del cliente. Conserva información documentada de la liberación que incluye la evidencia de conformidad con los criterios de aceptación y la trazabilidad a quienes autorizaron la liberación.',
    documentedInformation:
      'Conservar: información documentada de la liberación con evidencia de conformidad con criterios de aceptación y trazabilidad a quien la autorizó.',
    expectedEvidence:
      'Registro de liberación en recepción por lote: revisión de certificado de análisis, etiquetado, caducidad, integridad de empaque y cantidad, con firma.\nEstatus de cuarentena en el WMS hasta que Calidad libera el lote; solo entonces está disponible para venta.\nVerificación final antes de embarque: pedido completo, lotes correctos y condiciones de carga, con responsable identificado.\nLiberaciones excepcionales autorizadas por autoridad definida y, si aplica, por el cliente, con registro.\nCriterios de aceptación definidos por producto y etapa (recepción, embarque).',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Buena práctica recomendada: incluir en la liberación la verificación de permisos o avisos sanitarios de importación y del etiquetado comercial en español antes de poner el producto a la venta.',
    documents: [
      'Procedimiento de inspección y liberación en recepción.',
      'Criterios de aceptación por producto o familia.',
      'Matriz de autoridades para liberar y para autorizar liberaciones excepcionales.',
      'Instructivo de verificación de embarque.',
    ],
    records: [
      'Registros de inspección y liberación por lote con firma o usuario del sistema.',
      'Bitácora de cambios de estatus de cuarentena a liberado en el WMS.',
      'Registros de verificación de embarque.',
      'Autorizaciones de liberación excepcional.',
    ],
    interviews: [
      'Inspector de Calidad sobre los criterios que aplica para liberar un lote importado.',
      'Jefe de Almacén sobre qué impide surtir un lote en cuarentena.',
      'Gerente de Calidad sobre casos en que se liberó sin completar la verificación y quién lo autorizó.',
    ],
    observations: [
      'Inspección de un lote en andén conforme al plan de muestreo.',
      'Producto en cuarentena identificado y bloqueado en sistema.',
      'Verificación de embarque antes del cierre de unidad.',
    ],
    indicators: [
      'Tiempo de liberación en recepción (horas desde arribo hasta liberado).',
      'Porcentaje de lotes rechazados en recepción.',
      'Liberaciones excepcionales por mes (número).',
      'Quejas por lote o producto incorrecto entregado.',
    ],
    acceptableEvidence: [
      'Registro de liberación del lote con checklist completo, certificado de análisis adjunto y usuario del inspector que cambió el estatus a liberado.',
      'Autorización por escrito del Gerente de Calidad y del cliente para liberar un lote con etiqueta complementaria pendiente, con condiciones.',
      'Registro de verificación de embarque firmado por el supervisor.',
    ],
    commonGaps: [
      'Criterios de aceptación ambiguos o no escritos.',
      'Liberación por usuario genérico en el sistema que impide identificar a la persona.',
      'Verificación en recepción limitada a conteo de cajas.',
      'Autoridad para liberar no definida formalmente.',
    ],
    possibleNonconformities: [
      'Producto vendido o embarcado antes de ser liberado sin autorización de la autoridad pertinente.',
      'No se conserva evidencia de conformidad con criterios de aceptación en la liberación.',
      'Imposible identificar quién autorizó la liberación de un lote.',
    ],
    suggestedEvidence: [
      'Procedimiento de inspección y liberación.',
      'Criterios de aceptación por producto.',
      'Registro de inspección en recepción.',
      'Certificado de análisis del proveedor.',
      'Bitácora de cambio de estatus en el WMS.',
      'Registro de verificación de embarque.',
      'Autorización de liberación excepcional.',
      'Matriz de autoridades de liberación.',
    ],
    auditQuestions: [
      'Muéstreme la liberación de un lote importado reciente: ¿qué se verificó y quién lo liberó?',
      '¿Qué impide que se surta un lote que aún no se libera?',
      '¿Han liberado producto sin completar la verificación? ¿Quién lo autorizó y el cliente estuvo de acuerdo?',
      '¿Dónde están definidos los criterios de aceptación de este producto?',
      'En andén: ¿qué hace si el certificado de análisis no coincide con el lote físico?',
    ],
    relatedProcesses: [
      'Recepción de mercancías',
      'Inspección y liberación',
      'Almacenamiento',
      'Embarque y distribución',
      'Tecnologías de información',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-7-1',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.7.1',
    title: 'Control de las salidas no conformes (generalidades)',
    position: 52,
    summary:
      'Identificar y controlar las salidas no conformes para evitar su uso o entrega no intencionada, tratándolas (corrección, separación, información al cliente o concesión) y verificando tras la corrección.',
    requirementText:
      'La organización asegura que las salidas que no cumplen requisitos se identifiquen y controlen para impedir su uso o entrega no intencionada, y toma acciones adecuadas a la naturaleza de la no conformidad y a su efecto, incluidas las detectadas tras la entrega o durante la provisión del servicio. Trata las salidas no conformes mediante corrección; separación, contención, devolución o suspensión de la provisión; información al cliente; u obtención de autorización para aceptarlas bajo concesión, verificando la conformidad cuando se corrigen.',
    documentedInformation:
      'No exige información documentada específica en este apartado; ver 8.7.2 para la información a conservar.',
    expectedEvidence:
      'Área de producto no conforme o retenido separada, identificada y con acceso restringido.\nBloqueo de lotes no conformes en el WMS para evitar surtido.\nTratamiento definido por caso: re-etiquetado, reacondicionamiento, devolución al proveedor, destrucción o concesión.\nContención de lotes ya entregados: aviso a clientes, retención en tránsito, recolección.\nVerificación posterior a la corrección (p. ej., re-inspección de re-etiquetado) antes de liberar.',
    sectorNotes:
      'NOTA SECTORIAL (sector alimentario): Requisito sanitario (NOM-251 / regulación aplicable): la destrucción de producto no apto y el manejo de producto caducado pueden requerir condiciones y constancias específicas de la regulación sanitaria y ambiental.',
    documents: [
      'Procedimiento de control de producto no conforme, retenido y devuelto.',
      'Matriz de disposiciones y autoridades por tipo de no conformidad.',
      'Instructivo de identificación y resguardo de producto retenido.',
    ],
    records: [
      'Etiquetas y registros de retención.',
      'Reportes de producto no conforme con disposición.',
      'Registros de re-inspección después de corrección.',
      'Actas de destrucción o devolución al proveedor.',
    ],
    interviews: [
      'Responsable de Calidad sobre cómo se decide el destino de un lote no conforme.',
      'Almacenista sobre qué hace al detectar producto dañado o con etiqueta incorrecta.',
      'Responsable de Devoluciones sobre cómo se clasifica y controla el producto devuelto por clientes.',
    ],
    observations: [
      'Zona de retenido o no conforme identificada y sin mezcla con producto liberado.',
      'Coincidencia entre producto físico retenido y estatus bloqueado en sistema.',
      'Manejo de devoluciones en andén: identificación inmediata y ubicación en zona de revisión.',
    ],
    indicators: [
      'Valor de producto no conforme por causa (mensual).',
      'Tiempo promedio de disposición de producto retenido (días).',
      'Porcentaje de producto devuelto reintegrado a inventario vs destruido.',
      'Entregas de producto no conforme detectadas por el cliente (número).',
    ],
    acceptableEvidence: [
      'Lote con etiqueta sin información en español retenido, re-etiquetado por maquilador aprobado, re-inspeccionado al 100% y liberado con registro.',
      'Aviso a clientes y recolección de un lote entregado con caducidad incorrecta impresa, con reporte de contención.',
      'Devoluciones clasificadas en 24 horas como reintegrables, para devolución a proveedor o destrucción.',
    ],
    commonGaps: [
      'Producto retenido que permanece meses sin disposición.',
      'Área de no conforme sin identificación clara o con acceso libre.',
      'Correcciones sin verificación posterior.',
      'Devoluciones reintegradas al inventario sin revisión.',
    ],
    possibleNonconformities: [
      'Producto no conforme o retenido surtido y entregado a clientes por falta de control.',
      'Producto no conforme detectado después de la entrega sin acciones de contención ni aviso al cliente cuando procede.',
      'Producto corregido liberado sin verificar su conformidad.',
    ],
    suggestedEvidence: [
      'Procedimiento de producto no conforme.',
      'Etiqueta de retenido.',
      'Reporte de producto no conforme.',
      'Registro de re-inspección.',
      'Acta de destrucción.',
      'Nota de devolución al proveedor.',
      'Registro de clasificación de devoluciones.',
      'Aviso a clientes por producto no conforme entregado.',
    ],
    auditQuestions: [
      '¿Qué hacen cuando detectan un lote no conforme en recepción? Muéstreme un caso reciente.',
      'En recorrido: ¿dónde está el producto retenido y cómo se evita que se surta?',
      '¿Cómo manejan un producto no conforme que ya fue entregado al cliente?',
      '¿Cómo verifican un lote después de re-etiquetarlo o reacondicionarlo?',
      '¿Qué pasa con las devoluciones de clientes desde que llegan al andén?',
      '¿Cuánto tiempo lleva el producto más antiguo en la zona de retenido y por qué?',
    ],
    relatedProcesses: [
      'Inspección y liberación',
      'Recepción de mercancías',
      'Almacenamiento',
      'Inventarios',
      'Devoluciones',
      'Atención a clientes',
      'Compras',
    ],
    critical: false,
  },
  {
    logicalId: 'iso9001-2015-8-7-2',
    sectionLogicalId: 'iso9001-2015-sec-8',
    code: '8.7.2',
    title: 'Información documentada de salidas no conformes',
    position: 53,
    summary:
      'Conservar información documentada de las no conformidades: su descripción, las acciones y concesiones, y la autoridad que decide.',
    requirementText:
      'La organización conserva información documentada que describe la no conformidad, las acciones tomadas y las concesiones obtenidas, e identifica a la autoridad que decide la acción respecto a la no conformidad.',
    documentedInformation:
      'Conservar: descripción de la no conformidad, acciones tomadas, concesiones obtenidas y la autoridad que decide la acción.',
    expectedEvidence:
      'Reportes de producto no conforme con descripción específica (lote, cantidad, defecto, dónde se detectó).\nDisposición registrada: re-etiquetado, devolución, destrucción, venta con concesión, con fecha de ejecución.\nConcesiones firmadas por el cliente o autoridad interna con condiciones y alcance.\nFirma o usuario de quien decidió la disposición, conforme a la matriz de autoridades.',
    documents: [
      'Formato de reporte de producto no conforme.',
      'Matriz de autoridades para decidir disposiciones.',
      'Formato de concesión o desviación autorizada.',
    ],
    records: [
      'Reportes de no conformidad cerrados.',
      'Concesiones autorizadas.',
      'Actas de destrucción y notas de devolución al proveedor.',
      'Bitácora o log del sistema con la decisión y su autor.',
    ],
    interviews: [
      'Gerente de Calidad sobre quién puede autorizar cada tipo de disposición.',
      'Responsable de Devoluciones sobre cómo registra la clasificación y el destino de productos devueltos.',
      'Gerente Comercial sobre cómo se obtienen concesiones del cliente.',
    ],
    observations: [
      'Correspondencia entre producto en zona de retenido y reportes abiertos.',
      'Registros completos en el sistema o formatos físicos disponibles.',
      'Evidencia física de destrucción o devolución coherente con el registro.',
    ],
    indicators: [
      'Porcentaje de reportes de no conformidad con los cuatro elementos completos.',
      'Reportes de no conformidad abiertos con más de 30 días (número).',
      'Concesiones otorgadas por periodo.',
    ],
    acceptableEvidence: [
      'Reporte que describe 12 cajas del lote con abolladuras, disposición de devolución al proveedor, nota de crédito y firma del Gerente de Calidad.',
      'Concesión por correo del cliente aceptando un lote con 60% de vida útil remanente, anexada al reporte.',
      'Acta de destrucción con fotografías, testigos y autorización registrada.',
    ],
    commonGaps: [
      "Descripciones genéricas como 'producto malo' sin lote ni cantidad.",
      'Acciones registradas sin fecha o sin evidencia de ejecución.',
      'Autoridad para decidir no definida o no respetada.',
    ],
    possibleNonconformities: [
      'No se conserva información documentada de productos no conformes tratados.',
      'Producto vendido bajo concesión sin registro de la concesión.',
      'Registros que no identifican quién decidió la disposición.',
    ],
    suggestedEvidence: [
      'Reporte de producto no conforme.',
      'Formato de concesión.',
      'Acta de destrucción.',
      'Nota de devolución al proveedor.',
      'Matriz de autoridades de disposición.',
      'Registro de clasificación de devoluciones.',
      'Log del sistema de cambios de estatus.',
    ],
    auditQuestions: [
      'Muéstreme tres reportes de producto no conforme recientes: ¿qué se describió, qué se hizo y quién decidió?',
      '¿Han vendido producto bajo concesión? ¿Dónde está la autorización?',
      '¿Quién puede autorizar la destrucción de producto y dónde está definido?',
      '¿Cómo se relaciona el registro de no conformidad con la nota de crédito o la devolución al proveedor?',
    ],
    relatedProcesses: [
      'Inspección y liberación',
      'Devoluciones',
      'Compras',
      'Inventarios',
      'Atención a clientes',
      'Sistema de gestión de calidad',
    ],
    critical: false,
  },
];
