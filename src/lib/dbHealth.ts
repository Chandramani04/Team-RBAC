import prisma from "./PrismaClient";

export async function checkDBConnection() {
  try {
    await prisma.$queryRaw`Select 1`;
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
}
