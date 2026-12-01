import { prisma } from "../src/lib/db/prisma";
import { seedDatabase } from "../src/lib/db/seedData";

seedDatabase(prisma)
  .then(async () => {
    await prisma.$disconnect();
    console.log("Loyal Qatar database seeded.");
  })
  .catch(async (err) => {
    console.error("Failed to seed database:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
