'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

// SVG Icons
const Icons: Record<string, JSX.Element> = {
  home: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>,
  dashboard: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/></svg>,
  restaurant_menu: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M8.1 13.34l2.83-2.83L3.91 3.5c-1.56 1.56-1.56 4.09 0 5.66l4.19 4.18zm6.78-1.81c1.53.71 3.68.21 5.27-1.38 1.91-1.91 2.28-4.65.81-6.12-1.46-1.46-4.2-1.1-6.12.81-1.59 1.59-2.09 3.74-1.38 5.27L3.7 19.87l1.41 1.41L12 14.41l6.88 6.88 1.41-1.41L13.41 13l1.47-1.47z"/></svg>,
  receipt_long: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M19.5 3.5L18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2v14H3v3c0 1.66 1.34 3 3 3h12c1.66 0 3-1.34 3-3V2l-1.5 1.5zM19 19c0 .55-.45 1-1 1s-1-.45-1-1v-3H8V5h11v14z"/><path d="M9 7h6v2H9zm0 4h6v2H9z"/></svg>,
  group: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>,
  skillet: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M20 6h-2.18c.07-.31.18-.62.18-.96C18 3.36 16.64 2 15 2c-.95 0-1.78.5-2.27 1.24L12 4.4l-.73-1.16C10.78 2.5 9.95 2 9 2 7.36 2 6 3.36 6 5.04c0 .34.11.65.18.96H4c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h.28L6 20c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2l1.72-8H20c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2z"/></svg>,
  login: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M11 7L9.6 8.4l2.6 2.6H2v2h10.2l-2.6 2.6L11 17l5-5-5-5zm9 12h-8v2h8c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-8v2h8v14z"/></svg>,
  logout: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>,
  close: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>,
};

interface NavItem {
  href: string;
  label: string;
  icon: string;
  authRequired?: boolean;
  roles?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { href: '/',             label: 'เลือกโต๊ะ',    icon: 'home' },
  { href: '/admin',        label: 'Dashboard',   icon: 'dashboard',       authRequired: true, roles: ['admin'] },
  { href: '/admin/menu',   label: 'จัดการเมนู',  icon: 'restaurant_menu', authRequired: true, roles: ['admin'] },
  { href: '/admin/orders', label: 'ออเดอร์',     icon: 'receipt_long',    authRequired: true, roles: ['admin'] },
  { href: '/admin/users',  label: 'บัญชีผู้ใช้', icon: 'group',           authRequired: true, roles: ['admin'] },
  { href: '/kitchen',      label: 'หน้าจอครัว',  icon: 'skillet',         authRequired: true, roles: ['admin', 'kitchen', 'staff'] },
  { href: '/admin/login',  label: 'เข้าสู่ระบบ', icon: 'login' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem('token');
    const r = localStorage.getItem('role');
    setIsLoggedIn(!!token);
    setRole(r);
  }, [pathname]);

  const logout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setRole(null);
    setOpen(false);
    router.push('/admin/login');
  };

  const visibleItems = NAV_ITEMS.filter(item => {
    if (item.authRequired && !isLoggedIn) return false;
    if (!item.authRequired && item.href === '/admin/login' && isLoggedIn) return false;
    if (item.roles && role && !item.roles.includes(role)) return false;
    return true;
  });

  // Always show hamburger button — hide drawer content until mounted
  if (!mounted) {
    return (
      <button
        className="fixed top-3 left-4 z-50 w-10 h-10 flex flex-col items-center justify-center gap-[5px] rounded-xl bg-white shadow-md border border-gray-100"
        aria-label="เปิดเมนู"
      >
        <span className="w-5 h-0.5 bg-[#2f2e32] rounded-full" />
        <span className="w-5 h-0.5 bg-[#2f2e32] rounded-full" />
        <span className="w-3 h-0.5 bg-[#2f2e32] rounded-full self-end mr-[5px]" />
      </button>
    );
  }

  return (
    <>
      {/* Hamburger Button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed top-3 left-4 z-50 w-10 h-10 flex flex-col items-center justify-center gap-[5px] rounded-xl bg-white shadow-md border border-gray-100"
        aria-label="เปิดเมนู"
      >
        <span className="w-5 h-0.5 bg-[#2f2e32] rounded-full" />
        <span className="w-5 h-0.5 bg-[#2f2e32] rounded-full" />
        <span className="w-3 h-0.5 bg-[#2f2e32] rounded-full self-end mr-[5px]" />
      </button>

      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={() => setOpen(false)} />
      )}

      {/* Drawer */}
      <div className={`fixed top-0 left-0 h-full w-72 bg-[#faf5fb] z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-gray-100">
          <div>
            <h2 className="font-headline font-extrabold text-[#a83100] text-lg leading-none">The Living Kitchen</h2>
            {isLoggedIn && role && (
              <span className="text-xs text-gray-400 capitalize mt-0.5 block">{role}</span>
            )}
          </div>
          <button onClick={() => setOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500">
            {Icons.close}
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
          {visibleItems.map(item => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  active ? 'bg-[#a83100]/10 text-[#a83100] font-semibold' : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                <span className={active ? 'text-[#a83100]' : 'text-gray-400'}>{Icons[item.icon]}</span>
                <span className="font-label text-sm">{item.label}</span>
                {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#a83100]" />}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100">
          {isLoggedIn ? (
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
            >
              <span className="text-red-400">{Icons.logout}</span>
              <span className="font-label font-semibold text-sm">ออกจากระบบ</span>
            </button>
          ) : (
            <Link
              href="/admin/login"
              onClick={() => setOpen(false)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#a83100] text-white hover:bg-[#942a00] transition-colors"
            >
              <span className="text-white">{Icons.login}</span>
              <span className="font-label font-semibold text-sm">เข้าสู่ระบบ</span>
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
