'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api, SOCKET_URL } from '@/lib/api';
import { io, Socket } from 'socket.io-client';

interface MenuItem { _id: string; name: string; price: number; image: string; category: string; available: boolean; description: string; }
interface CartItem extends MenuItem { quantity: number; }
interface Order { _id: string; status: string; items: { name: string; quantity: number; price: number }[]; total_price: number; createdAt: string; }

const STATUS_LABEL: Record<string, { text: string; color: string }> = {
  pending:  { text: 'รอรับออเดอร์', color: 'bg-orange-100 text-orange-700' },
  accepted: { text: 'รับออเดอร์แล้ว', color: 'bg-blue-100 text-blue-700' },
  cooking:  { text: 'กำลังทำ', color: 'bg-yellow-100 text-yellow-700' },
  served:   { text: 'เสิร์ฟแล้ว', color: 'bg-green-100 text-green-700' },
};

export default function MenuPage() {
  const { table } = useParams<{ table: string }>();
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'menu' | 'orders'>('menu');
  const [activeCategory, setActiveCategory] = useState('ทั้งหมด');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/menu').then(r => setMenus(r.data.filter((m: MenuItem) => m.available)));
    api.get(`/orders/table/${table}`).then(r => setOrders(r.data));

    const s: Socket = io(SOCKET_URL);
    s.emit('join', `table_${table}`);
    s.on('order_update', (order: Order) => {
      setOrders(prev => {
        const idx = prev.findIndex(o => o._id === order._id);
        if (idx >= 0) { const n = [...prev]; n[idx] = order; return n; }
        return [order, ...prev];
      });
    });
    return () => { s.disconnect(); };
  }, [table]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const ex = prev.find(c => c._id === item._id);
      if (ex) return prev.map(c => c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(c => c._id === id ? { ...c, quantity: c.quantity + delta } : c).filter(c => c.quantity > 0));
  };

  const placeOrder = async () => {
    if (!cart.length) return;
    setLoading(true);
    try {
      const items = cart.map(c => ({ menu: c._id, name: c.name, price: c.price, quantity: c.quantity }));
      await api.post('/orders', { table_number: Number(table), items });
      setCart([]);
      const r = await api.get(`/orders/table/${table}`);
      setOrders(r.data);
      setActiveTab('orders');
    } finally { setLoading(false); }
  };

  const categories = ['ทั้งหมด', ...Array.from(new Set(menus.map(m => m.category)))];
  const filtered = activeCategory === 'ทั้งหมด' ? menus : menus.filter(m => m.category === activeCategory);
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);
  const cartTotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);

  return (
    <div className="bg-surface min-h-screen font-body">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 flex items-center justify-between px-5 h-16 bg-surface border-b border-outline-variant/30 pl-16">
        <div>
          <h1 className="font-headline font-extrabold text-primary text-lg leading-none">The Living Kitchen</h1>
          <p className="text-xs text-on-surface-variant">โต๊ะ {table}</p>
        </div>
        <button onClick={() => setActiveTab(activeTab === 'menu' ? 'orders' : 'menu')} className="relative">
          <span className="material-symbols-outlined text-primary text-2xl">
            {activeTab === 'menu' ? 'receipt_long' : 'restaurant_menu'}
          </span>
          {orders.filter(o => o.status !== 'served').length > 0 && activeTab === 'menu' && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-error text-white text-[10px] rounded-full flex items-center justify-center font-bold">
              {orders.filter(o => o.status !== 'served').length}
            </span>
          )}
        </button>
      </header>

      <main className="pt-16 pb-32">
        {activeTab === 'menu' ? (
          <>
            {/* Category Scroll */}
            <div className="flex gap-2 overflow-x-auto px-4 py-3 border-b border-outline-variant/20">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-label font-semibold transition-all ${
                    activeCategory === cat
                      ? 'bg-primary text-white'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Menu Grid */}
            <div className="px-4 pt-4 grid grid-cols-2 gap-3">
              {filtered.map(item => {
                const inCart = cart.find(c => c._id === item._id);
                return (
                  <div key={item._id} className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm">
                    <div className="relative h-36 overflow-hidden">
                      {item.image
                        ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full bg-surface-container flex items-center justify-center">
                            <span className="material-symbols-outlined text-4xl text-outline-variant">restaurant</span>
                          </div>
                      }
                    </div>
                    <div className="p-3">
                      <p className="font-headline font-bold text-sm text-on-surface leading-tight">{item.name}</p>
                      {item.description && <p className="text-xs text-on-surface-variant mt-0.5 line-clamp-1">{item.description}</p>}
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-headline font-black text-primary text-sm">฿{item.price}</span>
                        {inCart ? (
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => updateQty(item._id, -1)} className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center font-bold text-sm">-</button>
                            <span className="text-sm font-bold w-4 text-center">{inCart.quantity}</span>
                            <button onClick={() => updateQty(item._id, 1)} className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">+</button>
                          </div>
                        ) : (
                          <button onClick={() => addToCart(item)} className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center">
                            <span className="material-symbols-outlined text-base">add</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="px-4 pt-4 space-y-3">
            <h2 className="font-headline font-bold text-lg">ออเดอร์ของคุณ</h2>
            {orders.length === 0 ? (
              <div className="text-center py-16 text-on-surface-variant">
                <span className="material-symbols-outlined text-5xl block mb-2">receipt_long</span>
                ยังไม่มีออเดอร์
              </div>
            ) : orders.map(order => (
              <div key={order._id} className="bg-surface-container-lowest rounded-xl p-4 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-headline font-bold text-sm text-on-surface-variant">
                    #{order._id.slice(-5).toUpperCase()} · {new Date(order.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_LABEL[order.status]?.color}`}>
                    {STATUS_LABEL[order.status]?.text}
                  </span>
                </div>
                <div className="space-y-1 mb-3">
                  {order.items.map((it, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-on-surface">{it.name}</span>
                      <span className="text-on-surface-variant">x{it.quantity} · ฿{it.price * it.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-outline-variant/30 pt-2 flex justify-between">
                  <span className="text-sm text-on-surface-variant">รวม</span>
                  <span className="font-headline font-black text-primary">฿{order.total_price}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Cart Bar */}
      {cartCount > 0 && activeTab === 'menu' && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface border-t border-outline-variant/30">
          <button
            onClick={placeOrder}
            disabled={loading}
            className="w-full bg-primary text-white py-4 rounded-xl font-headline font-bold text-base flex items-center justify-between px-5 disabled:opacity-60 active:scale-[0.98] transition-transform"
          >
            <span className="bg-white/20 rounded-lg px-2 py-0.5 text-sm">{cartCount}</span>
            <span>{loading ? 'กำลังส่ง...' : 'สั่งอาหาร'}</span>
            <span className="font-black">฿{cartTotal}</span>
          </button>
        </div>
      )}

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center h-16 bg-surface/90 backdrop-blur border-t border-outline-variant/20 z-40" style={{ display: cartCount > 0 && activeTab === 'menu' ? 'none' : 'flex' }}>
        <button onClick={() => setActiveTab('menu')} className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-all ${activeTab === 'menu' ? 'text-primary' : 'text-on-surface-variant'}`}>
          <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: activeTab === 'menu' ? "'FILL' 1" : "'FILL' 0" }}>restaurant_menu</span>
          <span className="text-[10px] font-label font-medium">เมนู</span>
        </button>
        <button onClick={() => setActiveTab('orders')} className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-all relative ${activeTab === 'orders' ? 'text-primary' : 'text-on-surface-variant'}`}>
          <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: activeTab === 'orders' ? "'FILL' 1" : "'FILL' 0" }}>receipt_long</span>
          <span className="text-[10px] font-label font-medium">ออเดอร์</span>
          {orders.filter(o => o.status !== 'served').length > 0 && (
            <span className="absolute top-0 right-2 w-4 h-4 bg-error text-white text-[9px] rounded-full flex items-center justify-center font-bold">
              {orders.filter(o => o.status !== 'served').length}
            </span>
          )}
        </button>
      </nav>
    </div>
  );
}
