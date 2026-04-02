'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const router = useRouter();

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      router.push(data.role === 'kitchen' ? '/kitchen' : '/admin');
    } catch {
      setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form onSubmit={login} className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-orange-500 mb-6">🔐 เข้าสู่ระบบ</h1>
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        <input
          className="w-full border rounded-xl px-4 py-3 mb-3 focus:outline-none focus:ring-2 focus:ring-orange-300"
          placeholder="ชื่อผู้ใช้"
          value={form.username}
          onChange={e => setForm({ ...form, username: e.target.value })}
        />
        <input
          type="password"
          className="w-full border rounded-xl px-4 py-3 mb-6 focus:outline-none focus:ring-2 focus:ring-orange-300"
          placeholder="รหัสผ่าน"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
        />
        <button type="submit" className="w-full bg-orange-500 text-white py-3 rounded-xl font-bold text-lg hover:bg-orange-600">
          เข้าสู่ระบบ
        </button>
        <p className="text-center text-sm text-gray-400 mt-4">
          ยังไม่มีบัญชี?{' '}
          <Link href="/admin/register" className="text-orange-500 font-medium">สมัครสมาชิก Admin</Link>
        </p>
      </form>
    </div>
  );
}
