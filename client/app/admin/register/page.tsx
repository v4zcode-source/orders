'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', password: '', confirm: '', name: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

  const register = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (form.password !== form.confirm) return setError('รหัสผ่านไม่ตรงกัน');
    if (form.password.length < 6) return setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
    try {
      await api.post('/auth/register', { username: form.username, password: form.password, name: form.name });
      setSuccess('สมัครสมาชิกสำเร็จ กำลังไปหน้า Login...');
      setTimeout(() => router.push('/admin/login'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'เกิดข้อผิดพลาด');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form onSubmit={register} className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-orange-500 mb-1">📝 สมัครสมาชิก Admin</h1>
        <p className="text-center text-gray-400 text-sm mb-6">สำหรับผู้ดูแลระบบเท่านั้น</p>

        {error && <p className="text-red-500 text-sm mb-4 text-center bg-red-50 py-2 rounded-lg">{error}</p>}
        {success && <p className="text-green-600 text-sm mb-4 text-center bg-green-50 py-2 rounded-lg">{success}</p>}

        <input
          className="w-full border rounded-xl px-4 py-3 mb-3 focus:outline-none focus:ring-2 focus:ring-orange-300"
          placeholder="ชื่อ-นามสกุล"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
        />
        <input
          required
          className="w-full border rounded-xl px-4 py-3 mb-3 focus:outline-none focus:ring-2 focus:ring-orange-300"
          placeholder="ชื่อผู้ใช้"
          value={form.username}
          onChange={e => setForm({ ...form, username: e.target.value })}
        />
        <input
          required
          type="password"
          className="w-full border rounded-xl px-4 py-3 mb-3 focus:outline-none focus:ring-2 focus:ring-orange-300"
          placeholder="รหัสผ่าน (อย่างน้อย 6 ตัว)"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
        />
        <input
          required
          type="password"
          className="w-full border rounded-xl px-4 py-3 mb-6 focus:outline-none focus:ring-2 focus:ring-orange-300"
          placeholder="ยืนยันรหัสผ่าน"
          value={form.confirm}
          onChange={e => setForm({ ...form, confirm: e.target.value })}
        />
        <button type="submit" className="w-full bg-orange-500 text-white py-3 rounded-xl font-bold text-lg hover:bg-orange-600">
          สมัครสมาชิก
        </button>
        <p className="text-center text-sm text-gray-400 mt-4">
          มีบัญชีแล้ว?{' '}
          <Link href="/admin/login" className="text-orange-500 font-medium">เข้าสู่ระบบ</Link>
        </p>
      </form>
    </div>
  );
}
