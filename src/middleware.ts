/**
 * Guard de autorización ejecutado EN SERVIDOR (edge runtime).
 *
 * 1. Barrera de acceso opcional (Basic Auth) para entornos remotos de STAGING:
 *    si `STAGING_BASIC_AUTH` está definida (formato "usuario:contraseña"), TODA
 *    la app exige Basic Auth antes de cualquier otra cosa. Es la barrera real de
 *    acceso cuando no hay un reverse proxy delante (p. ej. en Railway, donde el
 *    HTTPS lo da la plataforma pero no el Basic Auth). Inerte si la variable no
 *    está definida → local y producción se comportan igual que antes.
 *    `/api/health` queda exento para permitir health checks de la plataforma.
 * 2. Protege las rutas privadas: si un usuario anónimo intenta acceder a
 *    `/dashboard`, se le redirige a `/login`. La validación nunca depende del
 *    cliente (ver AGENTS.md §5).
 */
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authProvider, SESSION_COOKIE_NAME } from '@/features/auth';

/** Prefijos de ruta que requieren sesión válida. */
const PROTECTED_PREFIXES = ['/dashboard'];

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/** Comparación de longitud constante para evitar fuga por temporización. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

const UNAUTHORIZED = new NextResponse('Authentication required.', {
  status: 401,
  headers: { 'WWW-Authenticate': 'Basic realm="C3 Sentinel (staging)", charset="UTF-8"' },
});

/**
 * Verifica el Basic Auth del encabezado contra `STAGING_BASIC_AUTH`.
 * Devuelve `null` si pasa (o si la barrera no está activada); una respuesta 401
 * si falla.
 */
function checkStagingBasicAuth(request: NextRequest, pathname: string): NextResponse | null {
  const expected = process.env.STAGING_BASIC_AUTH;
  if (!expected) return null; // barrera desactivada
  if (pathname === '/api/health') return null; // health check sin credenciales

  const header = request.headers.get('authorization') ?? '';
  if (!header.startsWith('Basic ')) return UNAUTHORIZED;

  let decoded = '';
  try {
    decoded = atob(header.slice('Basic '.length).trim());
  } catch {
    return UNAUTHORIZED;
  }

  return safeEqual(decoded, expected) ? null : UNAUTHORIZED;
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  const gate = checkStagingBasicAuth(request, pathname);
  if (gate) return gate;

  if (!isProtected(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = authProvider.getSession(token);

  if (!session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // La barrera de Basic Auth debe poder cubrir toda la app; se excluyen assets
  // estáticos y el health check. La lógica de sesión sigue aplicando solo a /dashboard.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
