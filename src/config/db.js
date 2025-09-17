import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    await prisma.$connect();
    console.log("Connected to Postgres successfully!");

    const dbTime = await prisma.$queryRaw`SELECT NOW();`;
    console.log(" DB Time:", dbTime);
  } catch (error) {
    console.error("Could not connect to Postgres:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
export default prisma