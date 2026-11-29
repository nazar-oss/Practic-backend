const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const plan = await prisma.$queryRawUnsafe(`
    EXPLAIN ANALYZE
    SELECT * FROM "Book"
    WHERE "isDeleted" = false AND "categoryId" = 3 AND "title" ILIKE '%Архітектура%'
  `);
  plan.forEach((row) => console.log(row['QUERY PLAN']));
}

main().finally(() => prisma.$disconnect());
