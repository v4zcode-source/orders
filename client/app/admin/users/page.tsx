'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User { _id: string; username: string; name: string; role: 'kitchen' | 'staff'; createdAt: string; }

const ROLE = {
  kitchen: { label: 'ครัว', icon: 'skillet', bg: 'bg-orange-100 text-orange-700' },
  staff:   { label: 'Staff', icon: 'badge', bg: 'bg-purple-100 text-purple-700' },
};

const EMPTY = { username: '', password: '', name: '', role: 'kitchen' as 'kitchen' | 'staff' };

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem('token')) { router.push('/admin/login'); return; }
    load();
  }, []);

  const load = () => api.get('/auth/users').then(r => setUsers(r.data));

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await api.post('/auth/users', form);
      setForm(EMPTY); setShowForm(false); load();
    } catch (err: any) {
      setError(err.response?.data?.message || 'เกิดข้อผิดพลาด');
    } finally { setLoading(false); }
  };

  const del = async (id: string, name: string) => {
    if (!confirm(`ลบบัญชี "${name}" ?`)) return;
    await api.delete(`/auth/users/${id}`); load();
  };

  const kitchens = users.filter(u => u.role === 'kitchen');
  const staffs   = users.filter(u => u.role === 'staff');

  return (
    <div className="min-h-screen bg-surface font-body">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-surface border-b border-outline-variant/30 px-5 h-14 flex items-center justify-between pl-16">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-on-surface-variant text-xl">arrow_back</span>
          </Link>
          <h1 className="font-headline font-bold text-on-surface">จัดการบัญชีผู้ใช้</h1>
        </div>
        <button
          onClick={() => { setForm(EMPTY); setError(''); setShowForm(true); }}
          className="flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-full text-sm font-label font-bold active:scale-95 transition-transform"
        >
          <span className="material-symbols-outlined text-base">person_add</span>
          เพิ่ม
        </button>
      </header>

      <main className="max-w-lg mx-auto p-4 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'ครัว', count: kitchens.length, icon: 'skillet', color: 'text-orange-500', bg: 'bg-orange-50' },
            { label: 'Staff', count: staffs.length, icon: 'badge', color: 'text-purple-500', bg: 'bg-purple-50' },
          ].map(s => (
            <div key={s.label} className={`${s.bg} rounded-2xl p-4 flex items-center gap-3`}>
              <span className={`material-symbols-outlined text-3xl ${s.color}`}>{s.icon}</span>
              <div>
                <p className={`font-headline font-black text-2xl ${s.color}`}>{s.count}</p>
                <p className="text-xs text-on-surface-variant font-label">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Kitchen Section */}
        <Section title="👨‍🍳 ครัว" users={kitchens} onDelete={del} />

        {/* Staff Section */}
        <Section title="🧑‍💼 Staff" users={staffs} onDelete={del} />

        {users.length === 0 && (
          <div className="text-center py-16 text-on-surface-variant">
            <span className="material-symbols-outlined text-5xl block mb-2 text-outline-variant">group</span>
            <p className="font-label font-semibold">ยังไม่มีบัญชีผู้ใช้</p>
            <p className="text-sm mt-1">กด "เพิ่ม" เพื่อสร้างบัญชีใหม่</p>
          </div>
        )}
      </main>

      {/* Create Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/20">
              <h2 className="font-headline font-bold text-on-surface">สร้างบัญชีใหม่</h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container">
                <span className="material-symbols-outlined text-on-surface-variant text-xl">close</span>
              </button>
            </div>

            <form onSubmit={create} className="p-5 space-y-4">
              {error && (
                <div className="flex items-center gap-2 bg-error/10 text-error px-3 py-2 rounded-xl text-sm">
                  <span className="material-symbols-outlined text-base">error</span>
                  {error}
                </div>
              )}

              {/* Role Selector */}
              <div>
                <p className="text-xs font-label font-semibold text-on-surface-variant mb-2 uppercase tracking-wider">ตำแหน่ง</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['kitchen', 'staff'] as const).map(r => (
                    <label key={r} className={`flex items-center gap-2 border-2 rounded-xl p-3 cursor-pointer transition-all ${
                      form.role === r ? 'border-primary bg-primary/5' : 'border-outline-variant/40'
                    }`}>
                      <input type="radio" className="hidden" value={r} checked={form.role === r} onChange={() => setForm({ ...form, role: r })} />
                      <span className={`material-symbols-outlined text-xl ${form.role === r ? 'text-primary' : 'text-on-surface-variant'}`}>
                        {ROLE[r].icon}
                      </span>
                      <span className={`font-label font-bold text-sm ${form.role === r ? 'text-primary' : 'text-on-surface-variant'}`}>
                        {ROLE[r].label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Fields */}
              {[
                { key: 'name', label: 'ชื่อ-นามสกุล', icon: 'person', type: 'text', required: false },
                { key: 'username', label: 'ชื่อผู้ใช้', icon: 'alternate_email', type: 'text', required: true },
                { key: 'password', label: 'รหัสผ่าน', icon: 'lock', type: 'password', required: true },
              ].map(f => (
                <div key={f.key} className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant text-xl">{f.icon}</span>
                  <input
                    required={f.required}
                    type={f.type}
                    placeholder={f.label}
                    value={(form as any)[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    className="w-full border border-outline-variant/40 rounded-xl pl-10 pr-4 py-3 text-sm bg-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
              ))}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white py-3 rounded-xl font-headline font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.98] transition-transform"
              >
                {loading
                  ? <><span className="material-symbols-outlined text-base animate-spin">progress_activity</span> กำลังสร้าง...</>
                  : <><span className="material-symbols-outlined text-base">person_add</span> สร้างบัญชี</>
                }
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, users, onDelete }: { title: string; users: User[]; onDelete: (id: string, name: string) => void }) {
  if (users.length === 0) return null;
  return (
    <div>
      <h2 className="font-headline font-bold text-sm text-on-surface-variant mb-2 uppercase tracking-wider">{title}</h2>
      <div className="space-y-2">
        {users.map(u => (
          <div key={u._id} className="bg-surface-container-lowest rounded-xl px-4 py-3 flex items-center gap-3 shadow-sm">
            {/* Avatar */}
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="font-headline font-black text-primary text-base">
                {(u.name || u.username).charAt(0).toUpperCase()}
              </span>
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-label font-bold text-on-surface text-sm truncate">{u.name || u.username}</p>
              <p className="text-xs text-on-surface-variant">@{u.username}</p>
            </div>
            {/* Role Badge */}
            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold flex-shrink-0 ${ROLE[u.role].bg}`}>
              {ROLE[u.role].label}
            </span>
            {/* Delete */}
            <button
              onClick={() => onDelete(u._id, u.name || u.username)}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-error/10 text-outline-variant hover:text-error transition-colors flex-shrink-0"
            >
              <span className="material-symbols-outlined text-lg">delete</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
