-- AUDIT-002 — Metadata versionada de frameworks + guía rica por requisito.
--
-- Migración ADITIVA: 0 DROP TABLE / 0 DROP COLUMN / 0 RENAME / 0 reescritura de datos /
-- 0 backfill obligatorio. Sin tablas ni entidades nuevas: las columnas pertenecen a
-- entidades existentes (template_versions, template_requirements), que YA tienen RLS
-- (`*_tenant_or_master`) y triggers de inmutabilidad; las columnas nuevas los heredan sin
-- cambios. Todos los campos son NULLABLE → los datos existentes siguen funcionando y las
-- versiones históricas no se modifican. Ver docs/audit-engine/AUDIT-002-PERSISTENCE.md.

-- template_versions: identidad normativa versionada + scoring + provenance.
ALTER TABLE "template_versions"     ADD COLUMN IF NOT EXISTS "version_label"   TEXT;
ALTER TABLE "template_versions"     ADD COLUMN IF NOT EXISTS "effective_date"  DATE;
ALTER TABLE "template_versions"     ADD COLUMN IF NOT EXISTS "scoring_config"  JSONB;
ALTER TABLE "template_versions"     ADD COLUMN IF NOT EXISTS "source_metadata" JSONB;

-- template_requirements: guía rica estructurada (RequirementGuidance del Audit Engine).
ALTER TABLE "template_requirements" ADD COLUMN IF NOT EXISTS "guidance"        JSONB;

-- Unicidad de la etiqueta normativa por framework. `version_label` es NULLABLE, por lo que
-- PostgreSQL permite múltiples NULL: las versiones históricas sin etiqueta no colisionan.
-- Sólo se impide que dos ediciones con la MISMA etiqueta coexistan en un mismo framework.
CREATE UNIQUE INDEX IF NOT EXISTS "template_versions_framework_version_label_key"
  ON "template_versions" ("framework_id", "version_label");
