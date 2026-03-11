import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowUpRight, Wallet, TrendingUp, ArrowDownLeft, Bell } from 'lucide-react';

const data = [
  { name: 'Mon', value: 400 },
  { name: 'Tue', value: 300 },
  { name: 'Wed', value: 600 },
  { name: 'Thu', value: 800 },
  { name: 'Fri', value: 500 },
  { name: 'Sat', value: 900 },
  { name: 'Sun', value: 1100 },
];

interface DashboardProps {
  profile: UserProfile | null;
  onNavigate: (page: string) => void;
}

export default function Dashboard({ profile, onNavigate }: DashboardProps) {
  if (!profile) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-blue-600 p-0.5">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.uid}`}
              className="w-full h-full rounded-full bg-[#0a0f1d]"
              alt="Avatar"
            />
          </div>
          <div>
            <h2 className="font-bold text-lg">Hi, {profile.name.split(' ')[0]} 👋</h2>
            <p className="text-xs text-emerald-500 font-medium">Silver Plan: 115% Monthly</p>
          </div>
        </div>
        <button className="w-10 h-10 rounded-full bg-[#151b2d] flex items-center justify-center text-gray-400">
          <Bell className="w-5 h-5" />
        </button>
      </div>

      {/* Main Balance Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-emerald-500 to-blue-600 p-8 shadow-xl shadow-emerald-500/20"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl rounded-full -mr-16 -mt-16" />
        <div className="relative z-10">
          <p className="text-white/70 text-sm font-medium uppercase tracking-wider mb-2">Total Balance</p>
          <h3 className="text-4xl font-bold mb-6">${profile.totalBalance.toLocaleString()}</h3>
          <div className="flex items-center gap-2 text-white/80">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium">+22.9% this month</span>
          </div>
        </div>
        <div className="absolute bottom-0 right-0 p-6 opacity-20">
          <TrendingUp className="w-24 h-24" />
        </div>
      </motion.div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#151b2d] rounded-3xl p-5 border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-lg">+12%</span>
          </div>
          <p className="text-gray-400 text-xs mb-1">Total Profit</p>
          <h4 className="text-xl font-bold">${profile.totalProfit.toLocaleString()}</h4>
        </div>
        <div className="bg-[#151b2d] rounded-3xl p-5 border border-white/5">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-blue-500 bg-blue-500/10 px-2 py-1 rounded-lg">Active</span>
          </div>
          <p className="text-gray-400 text-xs mb-1">Investments</p>
          <h4 className="text-xl font-bold">{profile.activeInvestments} Plans</h4>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex justify-between gap-4">
        <button 
          onClick={() => onNavigate('invest')}
          className="flex-1 bg-[#151b2d] hover:bg-[#1c243a] transition-colors rounded-2xl py-4 flex flex-col items-center gap-2 border border-white/5"
        >
          <ArrowUpRight className="w-6 h-6 text-emerald-500" />
          <span className="text-xs font-medium">Invest</span>
        </button>
        <button 
          onClick={() => onNavigate('deposit')}
          className="flex-1 bg-[#151b2d] hover:bg-[#1c243a] transition-colors rounded-2xl py-4 flex flex-col items-center gap-2 border border-white/5"
        >
          <ArrowDownLeft className="w-6 h-6 text-blue-500" />
          <span className="text-xs font-medium">Deposit</span>
        </button>
        <button 
          onClick={() => onNavigate('withdraw')}
          className="flex-1 bg-[#151b2d] hover:bg-[#1c243a] transition-colors rounded-2xl py-4 flex flex-col items-center gap-2 border border-white/5"
        >
          <Wallet className="w-6 h-6 text-purple-500" />
          <span className="text-xs font-medium">Withdraw</span>
        </button>
      </div>

      {/* Growth Chart */}
      <div className="bg-[#151b2d] rounded-[32px] p-6 border border-white/5">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold">Growth Chart</h3>
          <select className="bg-transparent text-xs text-gray-400 outline-none">
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
          </select>
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6b7280', fontSize: 10 }} 
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#151b2d', border: 'none', borderRadius: '12px', fontSize: '12px' }}
                itemStyle={{ color: '#10b981' }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorValue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
