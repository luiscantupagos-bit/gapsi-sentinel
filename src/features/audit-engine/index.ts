/**
 * Audit Engine — contratos universales de dominio (AUDIT-001).
 *
 * Punto de entrada único a la fundación del motor de auditorías: contratos de
 * framework package, scoring configurable, mapeo de transición, invariantes y
 * adapters sobre los modelos existentes. Sin BD ni UI.
 */

export * from './framework-package';
export * from './scoring';
export * from './transitions';
export * from './contracts';
export * from './adapters';
export * from './persistence';
export * from './execution';
export * from './fixtures';
export * from './version-comparison';
export * from './transition-fixtures';
