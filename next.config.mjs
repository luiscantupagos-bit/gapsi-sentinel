/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // exceljs (solo servidor, en src/server/studies.ts) se requiere de forma nativa
  // en tiempo de ejecución en vez de empaquetarse por webpack. Su dependencia
  // transitiva `unzipper` tiene un `require('@aws-sdk/client-s3')` PEREZOSO (solo
  // en la ruta S3, que exceljs nunca usa); al no empaquetarlo, el build no intenta
  // resolver ese módulo opcional y el runtime nunca lo ejecuta. SEC-001A.
  serverExternalPackages: ['exceljs'],
};

export default nextConfig;
