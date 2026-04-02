'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface MenuItem { _id: string; name: string; price: number; image: string; category: string; available: boolean; description: string; }
const EMPTY = { name: '', price: 0, image: '', category: 'อาหาร', available: true, description: '' };

export default function AdminMenuPage() {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem('token')) { router.push('/admin/login'); return; }
    load();
  }, []);

  const load = () => api.get('/menu').then(r => setMenus(r.data));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) await api.put(`/menu/${editing}`, form);
    else await api.post('/menu', form);
    setForm(EMPTY); setEditing(null); setShowForm(false); load();
  };

  const del = async (id: string) => {
    if (!confirm('ลบเมนูนี้?')) return;
    await api.delete(`/menu/${id}`); load();
  };

  const toggle = async (item: MenuItem) => {
    await api.put(`/menu/${item._id}`, { available: !item.available }); load();
  };

  const startEdit = (item: MenuItem) => {
    setForm({ name: item.name, price: item.price, image: item.image, category: item.category, available: item.available, description: item.description });
    setEditing(item._id); setShowForm(true);
  };

  return (
    <div className="min-h-screen bg-surface font-body">
      <header className="sticky top-0 z-10 bg-surface border-b border-outline-variant/30 px-5 h-14 flex items-center justify-between pl-16">
        <h1 className="font-headline font-extrabold text-primary text-lg">จัดการเมนู</h1>
        <button onClick={() => { setForm(EMPTY); setEditing(null); setShowForm(true); }} className="flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-full text-sm font-label font-bold">+ เพิ่ม</button>
      </header>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={save} className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-3">
            <h2 className="font-bold text-lg">{editing ? 'แก้ไขเมนู' : 'เพิ่มเมนู'}</h2>
            <input required className="w-full border rounded-xl px-3 py-2" placeholder="ชื่อเมนู" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <input className="w-full border rounded-xl px-3 py-2" placeholder="คำอธิบาย" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <input required type="number" className="w-full border rounded-xl px-3 py-2" placeholder="ราคา" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} />
            <input className="w-full border rounded-xl px-3 py-2" placeholder="หมวดหมู่" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
            <input className="w-full border rounded-xl px-3 py-2" placeholder="URL รูปภาพ" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.available} onChange={e => setForm({ ...form, available: e.target.checked })} />
              เปิดให้สั่ง
            </label>
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-primary text-white py-2 rounded-xl font-bold">บันทึก</button>
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-200 py-2 rounded-xl font-bold">ยกเลิก</button>
            </div>
          </form>
        </div>
      )}

      <div className="p-4 space-y-3 max-w-2xl mx-auto">
        {menus.map(item => (
          <div key={item._id} className={`bg-surface-container-lowest rounded-xl p-4 shadow-sm flex gap-3 ${!item.available ? 'opacity-50' : ''}`}>
            {item.image && <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />}
            <div className="flex-1">
              <p className="font-bold text-gray-800">{item.name}</p>
              <p className="text-sm text-gray-400">{item.category}</p>
              <p className="text-orange-500 font-bold">฿{item.price}</p>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => startEdit(item)} className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-lg">แก้ไข</button>
              <button onClick={() => toggle(item)} className={`text-xs px-2 py-1 rounded-lg ${item.available ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'}`}>
                {item.available ? 'ปิด' : 'เปิด'}
              </button>
              <button onClick={() => del(item._id)} className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-lg">ลบ</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
