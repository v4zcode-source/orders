'use client';
import { useEffect, useState } from 'react';
import { api, SOCKET_URL } from '@/lib/api';
import { io } from 'socket.io-client';
import { useRouter } from 'next/navigation';

interface OrderItem { name: string; quantity: number; price: number; }
interface Order { _id: string; table_number: number; items: OrderItem[]; status: string; createdAt: string; total_price: number; }

const STATUS: Record<string, { label: string; next: string; nextLabel: string; card: string; badge: string }> = {
  pending:  { label: 'รอรับ',     next: 'accepted', nextLabel: 'รับออเดอร์',  card: 'border-red-200 bg-red-50',            badge: 'bg-red-500 text-white' },
  accepted: { label: 'รับแล้ว',   next: 'cooking',  nextLabel: 'เริ่มทำ',     card: 'border-yellow-200 bg-yellow-50',      badge: 'bg-yellow-400 text-yellow-900' },
  cooking:  { label: 'กำลังทำ',   next: 'served',   nextLabel: 'เสิร์ฟแล้ว', card: 'border-blue-200 bg-blue-50',          badge: 'bg-blue-500 text-white' },
};

export default function KitchenPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [now, setNow] = useState<Date | null>(null);
  const router = useRouter();

  useEffect(() => {
    setNow(new Date());
    if (!localStorage.getItem('token')) { router.push('/admin/login'); return; }
    api.get('/orders').then(r => setOrders(r.data.filter((o: Order) => o.status !== 'served')));

    const s = io(SOCKET_URL);
    s.emit('join', 'kitchen');
    s.on('new_order', (order: Order) => setOrders(prev => [order, ...prev]));
    s.on('order_updated', (order: Order) => {
      setOrders(prev =>
        order.status === 'served'
          ? prev.filter(o => o._id !== order._id)
          : prev.map(o => o._id === order._id ? order : o)
      );
    });

    const tick = setInterval(() => setNow(new Date()), 30000);
    return () => { s.disconnect(); clearInterval(tick); };
  }, []);

  const updateStatus = (id: string, status: string) => api.put(`/orders/${id}/status`, { status });

  const elapsed = (createdAt: string) => {
    if (!now) return '';
    const mins = Math.floor((now.getTime() - new Date(createdAt).getTime()) / 60000);
    return mins < 1 ? 'เพิ่งสั่ง' : `${mins} นาทีที่แล้ว`;
  };

  const pending  = orders.filter(o => o.status === 'pending');
  const accepted = orders.filter(o => o.status === 'accepted');
  const cooking  = orders.filter(o => o.status === 'cooking');

  return (
    <div className="min-h-screen bg-surface font-body text-on-surface">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-surface border-b border-outline-variant/30 px-5 py-4 flex justify-between items-center pl-16">
        <div>
          <h1 className="font-headline font-extrabold text-xl text-on-surface">👨‍🍳 หน้าจอครัว</h1>
          <p className="text-xs text-on-surface-variant" suppressHydrationWarning>{now?.toLocaleTimeString('th-TH') ?? ''}</p>
        </div>
        <div className="flex gap-2">
          {[{ label: 'รอรับ', count: pending.length, color: 'bg-red-500' },
            { label: 'กำลังทำ', count: cooking.length, color: 'bg-blue-500' }].map(b => (
            <div key={b.label} className={`${b.color} px-3 py-1 rounded-full text-xs font-bold text-white`}>
              {b.label} {b.count}
            </div>
          ))}
        </div>
      </header>

      <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Columns */}
        {[
          { title: '🔴 รอรับออเดอร์', list: pending },
          { title: '🟡 รับแล้ว', list: accepted },
          { title: '🔵 กำลังทำ', list: cooking },
        ].map(({ title, list }) => (
          <div key={title}>
            <h2 className="font-headline font-bold text-sm text-on-surface-variant mb-3 uppercase tracking-wider">{title} ({list.length})</h2>
            <div className="space-y-3">
              {list.map(order => {
                const s = STATUS[order.status];
                return (
                  <div key={order._id} className={`rounded-xl border-2 p-4 ${s.card}`}>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="font-headline font-black text-3xl text-on-surface">{order.table_number}</span>
                        <p className="text-xs text-on-surface-variant font-label">โต๊ะ</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs px-2 py-1 rounded-full font-bold ${s.badge}`}>{s.label}</span>
                        <p className="text-xs text-on-surface-variant mt-1">{elapsed(order.createdAt)}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5 mb-4">
                      {order.items.map((it, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-on-surface">{it.name}</span>
                          <span className="font-bold text-on-surface">×{it.quantity}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-xs text-on-surface-variant">฿{order.total_price}</span>
                      <button
                        onClick={() => updateStatus(order._id, s.next)}
                        className="bg-on-surface text-surface text-xs font-headline font-bold px-4 py-2 rounded-lg active:scale-95 transition-transform"
                      >
                        {s.nextLabel} →
                      </button>
                    </div>
                  </div>
                );
              })}
              {list.length === 0 && (
                <div className="text-center py-8 text-on-surface-variant/40 text-sm">ไม่มีออเดอร์</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {orders.length === 0 && (
        <div className="text-center py-24 text-on-surface-variant/40">
          <span className="material-symbols-outlined text-6xl block mb-2">skillet</span>
          ไม่มีออเดอร์ที่รอดำเนินการ
        </div>
      )}
    </div>
  );
}
