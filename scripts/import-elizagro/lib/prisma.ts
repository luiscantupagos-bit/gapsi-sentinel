/**
 * DATA-001 · Cliente Prisma del importador.
 *
 * Conecta con `DATABASE_URL` (la de la carga LOCAL en PASO 4). Como el importador
 * corre con el rol propietario del esquema, RLS queda omitido (igual que el seed).
 * NUNCA debe apuntarse a la BD de producción sin autorización explícita.
 */
import { PrismaClient } from '@prisma/client';

let client: PrismaClient | undefined;

export function prisma(): PrismaClient {
  if (!client) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL no está definido para la carga local.');
    }
    client = new PrismaClient();
  }
  return client;
}

export async function disconnect(): Promise<void> {
  if (client) await client.$disconnect();
}
