import { Client } from 'pg';
import React from 'react';
// Kita buat komponen client terpisah di bawah untuk grafik agar server-side rendering Next.js berjalan lancar
import DashboardClient from './DashboardClient'; 

async function getTransaksis() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const res = await client.query('SELECT * FROM transaksi ORDER BY tanggal DESC');
    return res.rows;
  } catch (err) {
    return [];
  } finally {
    await client.end();
  }
}

export const revalidate = 0; // Memastikan data selalu segar/real-time setiap halaman di-refresh

export default async function Home() {
  const dataTransaksi = await getTransaksis();
  return (
    <main className="min-h-screen bg-slate-900 text-white p-4 max-w-4xl mx-auto flex flex-col gap-6">
      <header className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-teal-400">My Finance Dashboard</h1>
        <p className="text-xs text-slate-400">Data otomatis ter-update dari WhatsApp</p>
      </header>
      <DashboardClient transaksi={dataTransaksi} />
    </main>
  );
}