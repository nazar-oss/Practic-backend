const scenarios = [
  { name: '1. Повний каталог (GET /api/books)', url: 'http://localhost:5000/api/books' },
  { name: '2. Пошук і фільтр (GET /api/books?categoryId=3&search=Архітектура)', url: 'http://localhost:5000/api/books?categoryId=3&search=' + encodeURIComponent('Архітектура') },
  { name: '3. Категорії (GET /api/categories)', url: 'http://localhost:5000/api/categories' },
];

function getStats(times) {
  const sorted = [...times].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const p95Index = Math.ceil(sorted.length * 0.95) - 1;
  const p95 = sorted[p95Index];
  return { median: median.toFixed(2), p95: p95.toFixed(2) };
}

async function runBenchmark() {
  console.log('Запуск тестування продуктивності (15 запитів, 1-й відкидається)...\n');

  for (const sc of scenarios) {
    const times = [];
    let payloadSizeKB = 0;

    for (let i = 0; i < 15; i++) {
      const start = performance.now();
      const res = await fetch(sc.url);
      const text = await res.text();
      const duration = performance.now() - start;

      if (i > 0) {
        times.push(duration);
        payloadSizeKB = (Buffer.byteLength(text, 'utf8') / 1024).toFixed(2);
      }
    }

    const { median, p95 } = getStats(times);
    console.log(`${sc.name}`);
    console.log(`   Медіана: ${median} мс | 95-й перцентиль: ${p95} мс | Розмір: ${payloadSizeKB} КБ\n`);
  }
}

runBenchmark();