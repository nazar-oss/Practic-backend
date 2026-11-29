// @ts-nocheck
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const CATEGORIES = [
  'Історичний роман',
  'Українська класика',
  'Програмування та ІТ',
  'Фантастика',
  'Детективи',
  'Психологія',
  'Наукова література',
  'Поезія',
];

const FIRST_NAMES = ['Олександр', 'Іван', 'Тарас', 'Марія', 'Олена', 'Дмитро', 'Андрій', 'Софія', 'Максим', 'Наталія'];
const LAST_NAMES = ['Коваленко', 'Бондаренко', 'Ткаченко', 'Шевченко', 'Кравченко', 'Олійник', 'Мельник', 'Бойко', 'Ковальчук', 'Савченко'];
const ADJECTIVES = ['Таємничий', 'Забутий', 'Останній', 'Великий', 'Тихий', 'Темний', 'Світлий', 'Далекий', 'Новий', 'Старий'];
const NOUNS = ['шлях', 'світ', 'день', 'час', 'ліс', 'місто', 'код', 'алгоритм', 'спогад', 'горизонт'];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

async function main() {
  console.log('1. Перевірка категорій...');
  for (const name of CATEGORIES) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  const allCategories = await prisma.category.findMany();
  const categoryIds = allCategories.map((c) => c.id);

  console.log('2. Генерація 500 користувачів...');
  const usersData = Array.from({ length: 500 }, (_, i) => ({
    email: `reader_${Date.now()}_${i}@eknygosvit.ua`,
    fullName: `${randomItem(FIRST_NAMES)} ${randomItem(LAST_NAMES)}`,
    role: 'READER',
  }));
  await prisma.user.createMany({ data: usersData, skipDuplicates: true });
  const allUsers = await prisma.user.findMany({ select: { id: true } });

  console.log('3. Генерація 15 000 книг пакетами...');
  const TOTAL_BOOKS = 15000;
  const BATCH_SIZE = 3000;

  for (let offset = 0; offset < TOTAL_BOOKS; offset += BATCH_SIZE) {
    const booksBatch = Array.from({ length: BATCH_SIZE }, (_, idx) => {
      const num = offset + idx + 1;
      const isTarget = num % 500 === 0;
      return {
        title: isTarget
          ? `Архітектура програмних систем. Том ${num}`
          : `${randomItem(ADJECTIVES)} ${randomItem(NOUNS)} #${num}`,
        author: `${randomItem(FIRST_NAMES)} ${randomItem(LAST_NAMES)}`,
        isbn: `978-966-${String(num).padStart(7, '0')}`,
        publishYear: 1990 + (num % 36),
        categoryId: randomItem(categoryIds),
        internalNotes: `Інвентарний запис №${num}. Стан: задовільний. Полиця B-${num % 40}.`,
        isDeleted: num % 25 === 0,
      };
    });

    await prisma.book.createMany({ data: booksBatch, skipDuplicates: true });
    console.log(`   Додано ${offset + BATCH_SIZE} / ${TOTAL_BOOKS} книг`);
  }

  console.log('4. Генерація 5 000 записів бронювань (Loans)...');
  const allBooks = await prisma.book.findMany({ take: 5000, select: { id: true } });
  const loansData = Array.from({ length: 5000 }, (_, i) => ({
    userId: allUsers[i % allUsers.length]!.id,
    bookId: allBooks[i % allBooks.length]!.id,
    borrowedAt: new Date(Date.now() - (i % 60) * 86400000),
    returnedAt: i % 3 === 0 ? new Date() : null,
  }));
  await prisma.loan.createMany({ data: loansData });

  console.log('Готово! Базу даних наповнено тестовими даними.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });