'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface Order { _id: string; table_number: number; items: { name: string; quantity: number; price: number }[]; total_price: number; status: string; createdAt: string; }

const STATUS_LABEL: Record<string, string> = { pending: 'รอรับ', accepted: 'รับแล้ว', cooking: 'กำลังทำ', served: 'เสิร์ฟแล้ว' };
const STATUS_COLOR: Record<string, string> = {
  pending:  'bg-orange-100 text-orange-700',
  accepted: 'bg-blue-100 text-blue-700',
  cooking:  'bg-yellow-100 text-yellow-700',
  served:   'bg-green-100 text-green-700',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filterTable, setFilterTable] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem('token')) { router.push('/admin/login'); return; }
    setFilterDate(new Date().toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (filterDate) load();
  }, [filterTable, filterDate]);

  const load = () => {
    const params = new URLSearchParams();
    if (filterTable) params.set('table', filterTable);
    if (filterDate) params.set('date', filterDate);
    api.get(`/orders?${params}`).then(r => setOrders(r.data));
  };

  const totalRevenue = orders.reduce((s, o) => s + o.total_price, 0);

  return (
    <div className="min-h-screen bg-surface font-body">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-surface border-b border-outline-variant/30 px-5 h-16 flex items-center pl-16">
        <div className="flex-1">
          <h1 className="font-headline font-extrabold text-primary text-lg leading-none">รายการออเดอร์</h1>
          <p className="text-xs text-on-surface-variant">{orders.length} รายการ · ฿{totalRevenue.toLocaleString()}</p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-4">
        {/* Filters */}
        <div className="flex gap-2">
          <input
            type="date"
            className="flex-1 border border-outline-variant/40 rounded-xl px-3 py-2.5 text-sm bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
          />
          <select
            className="border border-outline-variant/40 rounded-xl px-3 py-2.5 text-sm bg-surface-container-lowest focus:outline-none"
            value={filterTable}
            onChange={e => setFilterTable(e.target.value)}
          >
            <option value="">ทุกโต๊ะ</option>
            {Array.from({ length: 20 }, (_, i) => i + 1).map(n => (
              <option key={n} value={n}>โต๊ะ {n}</option>
            ))}
          </select>
        </div>

        {/* Summary Bar */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'ทั้งหมด', value: orders.length, color: 'text-on-surface' },
            { label: 'กำลังดำเนินการ', value: orders.filter(o => o.status !== 'served').length, color: 'text-primary' },
            { label: 'ยอดรวม', value: `฿${totalRevenue.toLocaleString()}`, color: 'text-secondary' },
          ].map(s => (
            <div key={s.label} className="bg-surface-container-lowest rounded-xl p-3 text-center shadow-sm">
              <p className={`font-headline font-black text-lg ${s.color}`}>{s.value}</p>
              <p className="text-xs text-on-surface-variant">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Orders */}
        <div className="space-y-2">
          {orders.map(order => (
            <div key={order._id} className="bg-surface-container-lowest rounded-xl p-4 shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-headline font-black text-on-surface text-base">โต๊ะ {order.table_number}</span>
                  <span className="text-xs text-on-surface-variant">#{order._id.slice(-5).toUpperCase()}</span>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_COLOR[order.status]}`}>
                  {STATUS_LABEL[order.status]}
                </span>
              </div>
              <div className="space-y-0.5 mb-3">
                {order.items.map((it, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-on-surface-variant">{it.name} ×{it.quantity}</span>
                    <span className="text-on-surface-variant">฿{it.price * it.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-outline-variant/20">
                <span className="text-xs text-on-surface-variant" suppressHydrationWarning>
                  {order.createdAt ? new Date(order.createdAt).toLocaleString('th-TH') : ''}
                </span>
                <span className="font-headline font-black text-primary">฿{order.total_price}</span>
              </div>
            </div>
          ))}
          {orders.length === 0 && (
            <div className="text-center py-16 text-on-surface-variant">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-12 h-12 mx-auto mb-2 text-outline-variant">
                <path d="M19.5 3.5L18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2v14H3v3c0 1.66 1.34 3 3 3h12c1.66 0 3-1.34 3-3V2l-1.5 1.5zM19 19c0 .55-.45 1-1 1s-1-.45-1-1v-3H8V5h11v14z"/>
              </svg>
              <p className="font-label font-semibold">ไม่มีออเดอร์</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
