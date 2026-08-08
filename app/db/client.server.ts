import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

const poolConnection = mysql.createPool({
  uri: process.env.MYSQL_DATABASE_URL,
});

export const db = drizzle(poolConnection);
