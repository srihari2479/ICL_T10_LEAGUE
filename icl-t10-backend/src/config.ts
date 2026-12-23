// Load .env when present (Node 20.12+). Real environment variables win.
try { process.loadEnvFile(); } catch { /* no .env file */ }

export interface Config {
  port: number;
  nodeEnv: string;
  corsOrigin: string[];
  jwtSecret: string;
  mongoUri: string;
  uploadDir: string;
  seedAdminEmail: string;
  seedAdminPassword: string;
  /** Sponsor proposals at or above this amount (INR) need main admin approval. */
  sponsorApprovalLimit: number;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    port: Number(env.PORT ?? 4000),
    nodeEnv: env.NODE_ENV ?? 'development',
    corsOrigin: (env.CORS_ORIGIN ?? 'http://localhost:3001,http://localhost:5173').split(',').map((s) => s.trim()),
    jwtSecret: env.JWT_SECRET ?? 'dev-only-secret-dev-only-secret-dev-only',
    mongoUri: env.MONGO_URI ?? '',
    uploadDir: env.UPLOAD_DIR ?? './uploads',
    seedAdminEmail: env.SEED_ADMIN_EMAIL ?? 'admin@icl.local',
    seedAdminPassword: env.SEED_ADMIN_PASSWORD ?? 'ChangeMe!12345',
    sponsorApprovalLimit: Number(env.SPONSOR_APPROVAL_LIMIT ?? 500000),
  };
}

export const config = loadConfig();
