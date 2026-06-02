import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seed script complete. System tags are created per-user on first login via Clerk webhook.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
