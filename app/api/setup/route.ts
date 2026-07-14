import { Client } from 'pg';
import { NextResponse } from 'next/server';

export async function GET() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    // Membuat tabel keuangan jika belum ada
    await client.query(`
      CREATE TABLE IF NOT EXISTS transaksi (
        id SERIAL PRIMARY KEY,
        tanggal TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        keterangan TEXT,
        kategori TEXT,
        jenis TEXT,
        nominal BIGINT
      );
    `);
    return NextResponse.json({ message: "Tabel database berhasil dibuat!" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await client.end();
  }
}