import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const userId = "cmqktppbc0000fwg32ms137r8";
  const courseId = "cmql0ur6y004e1kwagfqh3b30";

  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (existing) {
    console.log("testuser is already enrolled in this course.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        userId,
        totalAmount: 44.99,
        status: "COMPLETED",
        items: {
          create: {
            courseId,
            price: 44.99,
          },
        },
      },
    });

    await tx.enrollment.create({
      data: { userId, courseId },
    });

    console.log(`Enrolled testuser in Advanced TypeScript Patterns. Order: ${order.id}`);
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
