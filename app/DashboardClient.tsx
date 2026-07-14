'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function DashboardClient({ transaksi }: { transaksi: any[] }) {
  const totalMasuk = transaksi.filter(t => t.jenis === 'Pemasukan').reduce((acc, curr) => acc + Number(curr.nominal), 0);
  const totalKeluar = transaksi.filter(t => t.jenis === 'Pengeluaran').reduce((acc, curr) => acc + Number(curr.nominal), 0);

  const dataGrafik = transaksi
    .filter(t => t.jenis === 'Pengeluaran')
    .reduce((acc: any[], curr) => {
      const s = acc.find(item => item.name === curr.kategori);
      if (s) s.value += Number(curr.nominal);
      else acc.push({ name: curr.kategori, value: Number(curr.nominal) });
      return acc;
    }, []);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800 p-4 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Total Masuk</p>
            <p className="text-lg font-bold text-emerald-400">Rp {totalMasuk.toLocaleString('id-ID')}</p>
          </div>
          <ArrowUpRight className="text-emerald-400" />
        </div>
        <div className="bg-slate-800 p-4 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Total Keluar</p>
            <p className="text-lg font-bold text-rose-400">Rp {totalKeluar.toLocaleString('id-ID')}</p>
          </div>
          <ArrowDownRight className="text-rose-400" />
        </div>
      </div>

      {dataGrafik.length > 0 && (
        <div className="bg-slate-800 p-4 rounded-2xl h-64 flex flex-col justify-center items-center">
          <p className="text-sm font-semibold mb-2">Pos Pengeluaran Terbesar</p>
          <ResponsiveContainer width="100%" height="80%">
            <PieChart>
              <Pie data={dataGrafik} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {dataGrafik.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-800">
        <p className="text-xs text-slate-400 mb-3 font-semibold uppercase">Riwayat Catatan WhatsApp</p>
        <div className="flex flex-col gap-3 max-h-60 overflow-y-auto">
          {transaksi.map((t, idx) => (
            <div key={idx} className="flex justify-between items-center border-b border-slate-800 pb-2">
              <div>
                <p className="text-sm font-medium">{t.keterangan}</p>
                <p className="text-[10px] text-slate-500">{t.kategori}</p>
              </div>
              <p className={`text-sm font-bold ${t.jenis === 'Pemasukan' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {t.jenis === 'Pemasukan' ? '+' : '-'} Rp {Number(t.nominal).toLocaleString('id-ID')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}