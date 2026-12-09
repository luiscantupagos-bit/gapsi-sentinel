/**
 * DATA-001 · Organización ELIZAGRO: org, perfil, tema documental, sitios y
 * usuarios por PUESTO (nunca personas).
 */
import {
  ALL_PUESTOS,
  AREAS,
  ORG_ID,
  ORG_NAME,
  ORG_SLUG,
  OWNER_PUESTO,
  SESSION_USER_EMAIL,
  SESSION_USER_ID,
  SITES,
  THEME,
  areaForPuesto,
  emailForPuesto,
  roleForPuesto,
} from '../config';
import { prisma } from '../lib/prisma';
import { detUuid, Report } from '../lib/util';

/** Cache puesto→userId para no reconsultar. */
const userCache = new Map<string, string>();

export function userIdForPuesto(puesto: string): string {
  return detUuid('user', emailForPuesto(puesto));
}

/** Garantiza un usuario (por puesto) y su membership en ELIZAGRO. Idempotente. */
export async function ensureUserForPuesto(puesto: string, report: Report): Promise<string> {
  const cached = userCache.get(puesto);
  if (cached) return cached;
  const db = prisma();
  const id = userIdForPuesto(puesto);
  const email = emailForPuesto(puesto);

  const existingUser = await db.user.findUnique({ where: { email } });
  await db.user.upsert({
    where: { email },
    update: { displayName: puesto },
    create: { id, email, displayName: puesto },
  });
  report.bump(existingUser ? 'updated' : 'created', 'users');

  const existingMem = await db.membership.findUnique({
    where: { organizationId_userId: { organizationId: ORG_ID, userId: id } },
  });
  await db.membership.upsert({
    where: { organizationId_userId: { organizationId: ORG_ID, userId: id } },
    update: { role: roleForPuesto(puesto), status: 'active' },
    create: {
      id: detUuid('membership', ORG_ID, id),
      organizationId: ORG_ID,
      userId: id,
      role: roleForPuesto(puesto),
      status: 'active',
    },
  });
  report.bump(existingMem ? 'updated' : 'created', 'memberships');

  userCache.set(puesto, id);
  return id;
}

export function siteIdForArea(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const s of SITES) map[s.name] = detUuid('site', ORG_ID, s.code);
  return map;
}

export async function seedOrganization(report: Report): Promise<void> {
  const db = prisma();

  const existingOrg = await db.organization.findUnique({ where: { id: ORG_ID } });
  await db.organization.upsert({
    where: { id: ORG_ID },
    update: { name: ORG_NAME, slug: ORG_SLUG },
    create: { id: ORG_ID, name: ORG_NAME, slug: ORG_SLUG },
  });
  report.bump(existingOrg ? 'updated' : 'created', 'organizations');

  // Perfil general (nombre legal mínimo; sin RFC/dirección reales inventados).
  await db.organizationProfile.upsert({
    where: { organizationId: ORG_ID },
    update: { commercialName: ORG_NAME, legalName: 'ELIZONDO AGROALIMENTOS' },
    create: {
      organizationId: ORG_ID,
      commercialName: ORG_NAME,
      legalName: 'ELIZONDO AGROALIMENTOS',
    },
  });
  report.bump('updated', 'organization_profiles');

  // Tema documental (colores Elizondo).
  await db.documentTheme.upsert({
    where: { organizationId: ORG_ID },
    update: { ...THEME },
    create: { organizationId: ORG_ID, ...THEME },
  });
  report.bump('updated', 'document_themes');

  // Sitios.
  for (const s of SITES) {
    const id = detUuid('site', ORG_ID, s.code);
    const existing = await db.site.findUnique({ where: { id } });
    await db.site.upsert({
      where: { id },
      update: { code: s.code, name: s.name },
      create: { id, organizationId: ORG_ID, code: s.code, name: s.name },
    });
    report.bump(existing ? 'updated' : 'created', 'sites');
  }

  // Usuario de la sesión del app (dev): owner de ELIZAGRO con id fijo.
  const existingSessionUser = await db.user.findUnique({ where: { id: SESSION_USER_ID } });
  await db.user.upsert({
    where: { id: SESSION_USER_ID },
    update: { email: SESSION_USER_EMAIL, displayName: `${OWNER_PUESTO} (sesión)` },
    create: {
      id: SESSION_USER_ID,
      email: SESSION_USER_EMAIL,
      displayName: `${OWNER_PUESTO} (sesión)`,
    },
  });
  report.bump(existingSessionUser ? 'updated' : 'created', 'users');
  await db.membership.upsert({
    where: { organizationId_userId: { organizationId: ORG_ID, userId: SESSION_USER_ID } },
    update: { role: 'owner', status: 'active' },
    create: {
      id: detUuid('membership', ORG_ID, SESSION_USER_ID),
      organizationId: ORG_ID,
      userId: SESSION_USER_ID,
      role: 'owner',
      status: 'active',
    },
  });

  // Usuarios base por puesto (uno por puesto).
  for (const puesto of ALL_PUESTOS) {
    await ensureUserForPuesto(puesto, report);
  }

  // Validación suave: áreas conocidas (no persiste catálogo propio; owner_area es texto).
  void AREAS;
  void areaForPuesto;
}
