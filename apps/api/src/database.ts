import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
export class Database extends PrismaClient {
  constructor(url: string) {
    super({
      adapter: new PrismaPg({
        connectionString: url,
        connectionTimeoutMillis: 2000,
        query_timeout: 2500,
      }),
    });
  }
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
