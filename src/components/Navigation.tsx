import { Home, TrendingUp, History, User, ShieldCheck } from 'lucide-react';

interface NavigationProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  isAdmin?: boolean;
}

export default function Navigation({ currentPage, setCurrentPage, isAdmin }: NavigationProps) {
  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'invest', icon: TrendingUp, label: 'Invest' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  if (isAdmin) {
    navItems.push({ id: 'admin', icon: ShieldCheck, label: 'Admin' });
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#151b2d]/80 backdrop-blur-lg border-t border-white/5 px-6 py-4 flex justify-between items-center z-50">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setCurrentPage(item.id)}
          className={`flex flex-col items-center gap-1 transition-colors ${
            currentPage === item.id ? 'text-emerald-500' : 'text-gray-400'
          }`}
        >
          <item.icon className="w-6 h-6" />
          <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
