import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const connectDB = async () => {
  try {
    const client = await pool.connect();
    console.log('🟢 [Database] Успішно підключено до PostgreSQL');
    client.release();
  } catch (error) {
    console.error('🔴 [Database Error] Помилка підключення до БД:', error);
    process.exit(1);
  }
};

export default pool;