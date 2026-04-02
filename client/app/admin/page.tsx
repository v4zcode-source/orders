'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Order {
  _id: string; table_number: number;
  items: { name: string; quantity: number; price: number }[];
  total_price: number; status: string; createdAt: string;
}

const STATUS_LABEL: Record<string, string> = { pending: 'รอรับ', accepted: 'รับแล้ว', cooking: 'กำลังทำ', served: 'เสิร์ฟแล้ว' };
const STATUS_COLOR: Record<string, string> = {
  pending: 'bg-orange-100 text-orange-700',
  accepted: 'bg-blue-100 text-blue-700',
  cooking: 'bg-yellow-100 text-yellow-700',
  served: 'bg-green-100 text-green-700',
};

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filterDate, setFilterDate] = useState('');
  const [filterTable, setFilterTable] = useState('');
  const [receipt, setReceipt] = useState<{ table: number; orders: Order[] } | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem('token')) { router.push('/admin/login'); return; }
    setFilterDate(new Date().toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (filterDate) load();
  }, [filterDate, filterTable]);

  const load = () => {
    const p = new URLSearchParams();
    if (filterDate) p.set('date', filterDate);
    if (filterTable) p.set('table', filterTable);
    api.get(`/orders?${p}`).then(r => setOrders(r.data));
  };

  const updateStatus = async (id: string, status: string) => {
    await api.put(`/orders/${id}/status`, { status });
    load();
  };

  const logout = () => { localStorage.clear(); router.push('/admin/login'); };

  const totalRevenue = orders.reduce((s, o) => s + o.total_price, 0);
  const servedCount = orders.filter(o => o.status === 'served').length;
  const activeCount = orders.filter(o => o.status !== 'served').length;

  // Group by table for receipt
  const tableGroups = orders.reduce((acc, o) => {
    if (!acc[o.table_number]) acc[o.table_number] = [];
    acc[o.table_number].push(o);
    return acc;
  }, {} as Record<number, Order[]>);

  const openReceipt = (table: number) => setReceipt({ table, orders: tableGroups[table] });

  const printReceipt = () => window.print();

  return (
    <div className="min-h-screen bg-surface font-body">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-surface border-b border-outline-variant/30 px-5 py-3 flex justify-between items-center pl-16">
        <h1 className="font-headline font-extrabold text-primary text-lg">The Living Kitchen</h1>
        <div className="flex gap-2 items-center">
          <Link href="/kitchen" className="text-xs bg-surface-container px-3 py-1.5 rounded-full font-label font-semibold text-on-surface-variant">👨‍🍳 ครัว</Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-5">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'ยอดขายวันนี้', value: `฿${totalRevenue.toLocaleString()}`, icon: 'payments', color: 'text-primary' },
            { label: 'ออเดอร์ทั้งหมด', value: orders.length, icon: 'receipt_long', color: 'text-secondary' },
            { label: 'กำลังดำเนินการ', value: activeCount, icon: 'skillet', color: 'text-tertiary' },
          ].map(c => (
            <div key={c.label} className="bg-surface-container-lowest rounded-xl p-4 shadow-sm text-center">
              <span className={`material-symbols-outlined text-2xl ${c.color}`}>{c.icon}</span>
              <p className={`font-headline font-black text-xl mt-1 ${c.color}`}>{c.value}</p>
              <p className="text-xs text-on-surface-variant mt-0.5">{c.label}</p>
            </div>
          ))}
        </div>

        {/* Quick Nav */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/admin/menu" className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex items-center gap-3 hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-2xl text-primary">restaurant_menu</span>
            <div><p className="font-label font-bold text-sm">จัดการเมนู</p><p className="text-xs text-on-surface-variant">เพิ่ม แก้ไข ลบ</p></div>
          </Link>
          <Link href="/admin/users" className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex items-center gap-3 hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-2xl text-secondary">group</span>
            <div><p className="font-label font-bold text-sm">จัดการบัญชี</p><p className="text-xs text-on-surface-variant">Kitchen / Staff</p></div>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <input type="date" className="flex-1 border border-outline-variant rounded-xl px-3 py-2 text-sm bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/30"
            value={filterDate} onChange={e => setFilterDate(e.target.value)} />
          <select className="border border-outline-variant rounded-xl px-3 py-2 text-sm bg-surface-container-lowest focus:outline-none"
            value={filterTable} onChange={e => setFilterTable(e.target.value)}>
            <option value="">ทุกโต๊ะ</option>
            {Array.from({ length: 20 }, (_, i) => i + 1).map(n => <option key={n} value={n}>โต๊ะ {n}</option>)}
          </select>
        </div>

        {/* Table Summary */}
        {!filterTable && (
          <div>
            <h2 className="font-headline font-bold text-base mb-3">สรุปต่อโต๊ะ</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {Object.entries(tableGroups).map(([table, tOrders]) => {
                const total = tOrders.reduce((s, o) => s + o.total_price, 0);
                const allServed = tOrders.every(o => o.status === 'served');
                return (
                  <button key={table} onClick={() => openReceipt(Number(table))}
                    className={`rounded-xl p-3 text-left shadow-sm border-2 transition-all hover:scale-[1.02] ${allServed ? 'border-green-200 bg-green-50' : 'border-outline-variant/30 bg-surface-container-lowest'}`}>
                    <p className="font-headline font-black text-2xl text-on-surface">โต๊ะ {table}</p>
                    <p className="font-bold text-primary text-sm">฿{total.toLocaleString()}</p>
                    <p className="text-xs text-on-surface-variant">{tOrders.length} ออเดอร์</p>
                    <p className={`text-xs font-semibold mt-1 ${allServed ? 'text-green-600' : 'text-orange-500'}`}>
                      {allServed ? '✓ เสิร์ฟครบแล้ว' : '● กำลังดำเนินการ'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Orders List */}
        <div>
          <h2 className="font-headline font-bold text-base mb-3">รายการออเดอร์ ({orders.length})</h2>
          <div className="space-y-2">
            {orders.map(order => (
              <div key={order._id} className="bg-surface-container-lowest rounded-xl p-4 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-headline font-bold text-on-surface">โต๊ะ {order.table_number}</span>
                    <span className="text-xs text-on-surface-variant ml-2">#{order._id.slice(-5).toUpperCase()}</span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold ${STATUS_COLOR[order.status]}`}>
                    {STATUS_LABEL[order.status]}
                  </span>
                </div>
                <div className="space-y-0.5 mb-2">
                  {order.items.map((it, i) => (
                    <p key={i} className="text-sm text-on-surface-variant">{it.name} ×{it.quantity} = ฿{it.price * it.quantity}</p>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-outline-variant/20">
                  <div>
                  <p className="text-xs text-on-surface-variant">{new Date(order.createdAt).toLocaleString('th-TH')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-headline font-black text-primary">฿{order.total_price}</span>
                    {order.status !== 'served' && (
                      <button onClick={() => updateStatus(order._id, 'served')}
                        className="text-xs bg-green-500 text-white px-3 py-1 rounded-lg font-semibold">
                        ยืนยันเสิร์ฟ
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {orders.length === 0 && <p className="text-center text-on-surface-variant py-10">ไม่มีออเดอร์</p>}
          </div>
        </div>
      </main>

      {/* Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setReceipt(null)}>
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
            {/* Receipt Content */}
            <div id="receipt" className="p-6">
              <div className="text-center mb-4">
                <h2 className="font-headline font-black text-xl text-primary">The Living Kitchen</h2>
                <p className="text-xs text-on-surface-variant">ใบเสร็จรับเงิน</p>
                <p className="text-xs text-on-surface-variant" suppressHydrationWarning>{new Date().toLocaleString('th-TH')}</p>
              </div>
              <div className="border-t border-b border-dashed border-outline-variant py-3 mb-3">
                <p className="font-headline font-bold text-center text-lg">โต๊ะ {receipt.table}</p>
              </div>
              {receipt.orders.map(order => (
                <div key={order._id} className="mb-3">
                  <p className="text-xs text-on-surface-variant mb-1">
                    ออเดอร์ #{order._id.slice(-5).toUpperCase()} · {new Date(order.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  {order.items.map((it, i) => (
                    <div key={i} className="flex justify-between text-sm py-0.5">
                      <span>{it.name} ×{it.quantity}</span>
                      <span>฿{it.price * it.quantity}</span>
                    </div>
                  ))}
                </div>
              ))}
              <div className="border-t border-dashed border-outline-variant pt-3 mt-2">
                <div className="flex justify-between font-headline font-black text-lg">
                  <span>รวมทั้งหมด</span>
                  <span className="text-primary">฿{receipt.orders.reduce((s, o) => s + o.total_price, 0).toLocaleString()}</span>
                </div>
              </div>
              <p className="text-center text-xs text-on-surface-variant mt-4">ขอบคุณที่ใช้บริการ 🙏</p>
            </div>
            <div className="flex gap-2 px-6 pb-5">
              <button onClick={printReceipt} className="flex-1 bg-primary text-white py-3 rounded-xl font-headline font-bold flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-base">print</span> พิมพ์ใบเสร็จ
              </button>
              <button onClick={() => setReceipt(null)} className="flex-1 bg-surface-container py-3 rounded-xl font-headline font-bold text-on-surface-variant">
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
