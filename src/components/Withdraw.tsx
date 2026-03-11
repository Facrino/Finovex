import { useState } from 'react';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { Wallet, ArrowRight, AlertCircle } from 'lucide-react';

export default function Withdraw({ profile }: { profile: UserProfile | null }) {
  const [amount, setAmount] = useState('');
  const [address, setAddress] = useState('');

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">Withdraw Funds</h2>
        <p className="text-gray-400 text-sm">Transfer your earnings to your external wallet.</p>
      </div>

      <div className="bg-[#151b2d] rounded-[32px] p-8 border border-white/5 space-y-6">
        <div className="flex justify-between items-center p-4 bg-[#0a0f1d] rounded-2xl border border-white/5">
          <div>
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Available Balance</p>
            <p className="text-xl font-bold text-emerald-500">${profile.totalBalance.toLocaleString()}</p>
          </div>
          <Wallet className="w-8 h-8 text-gray-700" />
        </div>

        <div>
          <label className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-3 block">Withdrawal Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xl">$</span>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-[#0a0f1d] border border-white/5 rounded-2xl py-4 pl-10 pr-4 text-2xl font-bold focus:outline-none focus:border-blue-500/50"
            />
          </div>
          <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-500">
            <AlertCircle className="w-3 h-3" />
            <span>Minimum withdrawal: $11.00</span>
          </div>
        </div>

        <div>
          <label className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-3 block">Wallet Address (USDT TRC20)</label>
          <input
            type="text"
            placeholder="Enter your TRC20 address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-[#0a0f1d] border border-white/5 rounded-2xl py-4 px-4 text-sm focus:outline-none focus:border-blue-500/50"
          />
        </div>

        <button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
          Withdraw Now
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4">
        <p className="text-xs text-blue-400 leading-relaxed">
          Withdrawals are processed within 24 hours. Please double-check your wallet address before confirming.
        </p>
      </div>
    </div>
  );
}
