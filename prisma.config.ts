import 'dotenv/config'
import { defineConfig, env } from 'prisma/config'

// Les migrations s'exécutent avec le compte propriétaire (qp_owner).
// L'API, elle, se connecte avec qp_api (DATABASE_URL), qui ne peut pas modifier le schéma.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL_OWNER'),
  },
})
