import "dotenv/config";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const dbUrl = `${process.env.DATABASE_URL}`;
if (!dbUrl) {
  throw new Error("No database url found");
}

const adapter = new PrismaPg({ connectionString: dbUrl });

declare global {
  // ensure the global singleton uses the generated Prisma client type
  var _prismaClient: PrismaClient | null;
}

const prisma = global._prismaClient || new PrismaClient({ adapter });
global._prismaClient = prisma;

export default prisma;
