'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Settings, FileText, Briefcase, Activity } from 'lucide-react';
import { useAppStore } from '@/lib/store';

export function Sidebar() {
  const pathname = usePathname();
  const { jobs, user, login, logout } = useAppStore();

  const newJobsCount = jobs.filter(j => j.status === 'new').length;

  const navItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Jobs', href: '/jobs', icon: Briefcase, badge: newJobsCount },
    { name: 'Proposals', href: '/proposals', icon: FileText },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-64 flex-col border-r border-zinc-800 bg-zinc-950 text-zinc-300">
      <div className="flex h-16 items-center gap-2 border-b border-zinc-800 px-6">
        <Activity className="h-6 w-6 text-emerald-500" />
        <span className="text-lg font-bold text-zinc-100">Upwork AI</span>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </div>
                {item.badge ? (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-medium text-emerald-500">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="border-t border-zinc-800 p-4">
        <div className="rounded-lg bg-zinc-900 p-3 mb-4">
          <p className="text-xs font-medium text-zinc-400">Pipeline Status</p>
          <div className="mt-2 flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm text-zinc-300">Monitoring Active</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          {user ? (
            <div className="flex items-center gap-3 w-full">
              <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-bold text-emerald-500 overflow-hidden">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="User" className="h-full w-full object-cover" />
                ) : (
                  user.email?.charAt(0).toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user.displayName || 'User'}</p>
                <button onClick={logout} className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">Sign Out</button>
              </div>
            </div>
          ) : (
            <button
              onClick={login}
              className="w-full rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-500 transition-colors"
            >
              Sign In to Sync
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
