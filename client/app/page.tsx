'use client';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <h1 className="text-3xl font-bold text-orange-500 mb-2">🍽️ ยินดีต้อนรับ</h1>
      <p className="text-gray-500 mb-8">กรุณาเลือกหมายเลขโต๊ะของคุณ</p>
      <div className="grid grid-cols-4 gap-3 w-full max-w-sm">
        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => router.push(`/menu/${n}`)}
            className="bg-white border-2 border-orange-300 rounded-xl py-4 text-xl font-bold text-orange-600 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all active:scale-95"
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
