type PrismaClientLike = {
  chat: {
    create: (args: { data: { message: string; sender: "user" | "bot" } }) => Promise<unknown>;
    findMany: (args: { orderBy: { createdAt: "asc" | "desc" }; take: number }) => Promise<unknown[]>;
  };
};

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClientLike;
};

export async function getPrisma() {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma;
  }

  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  }) as unknown as PrismaClientLike;

  globalForPrisma.prisma = prisma;
  return prisma;
}
