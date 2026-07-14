import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
import { Client } from 'pg';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    const { message } = await req.json();
    if (!message) return NextResponse.json({ error: "Pesan kosong" }, { status: 400 });

    // 1. Olah pesan dengan Gemini AI
    const systemPrompt = `Kamu adalah AI pencatat keuangan. Ekstrak teks menjadi JSON objek tunggal tanpa markdown (jangan pakai \`\`\`json). Format wajib: {"keterangan": "string", "kategori": "Makanan/Transportasi/Hiburan/Tagihan/Pendapatan/Lainnya", "jenis": "Pemasukan" atau "Pengeluaran", "nominal": angka}. Chat: "${message}"`;
    
    const { text } = await generateText({
      model: google('gemini-1.5-flash'),
      system: systemPrompt,
      prompt: message,
    });

    const data = JSON.parse(text.trim());

    // 2. Simpan ke Database Cloud Neon
    await client.connect();
    await client.query(
      'INSERT INTO transaksi (keterangan, kategori, jenis, nominal) VALUES ($1, $2, $3, $4)',
      [data.keterangan, data.kategori, data.jenis, data.nominal]
    );

    // 3. Kirim respons balik untuk WhatsApp
    return NextResponse.json({
      status: "success",
      reply: `✅ *Tercatat!*\n📌 *Keterangan:* ${data.keterangan}\n📂 *Kategori:* ${data.kategori}\n🔄 *Jenis:* ${data.jenis}\n💰 *Nominal:* Rp ${data.nominal.toLocaleString('id-ID')}\n\n📊 *Lihat Dashboard:* ${process.env.DASHBOARD_URL}`
    });

  } catch (error: any) {
    console.error("Detail Eror Webhook:", error);
    
    // Tetap kirim balasan ke WA agar Anda tahu sistemnya hidup tapi sedang eror
    return NextResponse.json({ 
      reply: `❌ *Gagal Mencatat*\n\nTerjadi kesalahan teknis pada sistem AI atau database cloud Anda. Sila cek log Vercel.` 
    });
  } finally {
    await client.end();
  }
}
