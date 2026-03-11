import { useState } from 'react';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { Copy, Check, Info, Wallet, CreditCard, Smartphone } from 'lucide-react';

export default function Deposit({ profile }: { profile: UserProfile | null }) {
  const [amount, setAmount] = useState('10.00');
  const [copied, setCopied] = useState(false);
  const [method, setMethod] = useState('crypto');
  const usdtAddress = 'TDg6nzpAbEBNw53L2wiKPjRxAA7naB9aQG';

  const handleCopy = () => {
    navigator.clipboard.writeText(usdtAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const methods = [
    { id: 'crypto', icon: Wallet, label: 'Cryptocurrency', color: 'text-emerald-500' },
    { id: 'card', icon: CreditCard, label: 'Credit / Debit Card', color: 'text-blue-500' },
    { id: 'mobile', icon: Smartphone, label: 'Mobile Money', color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">Deposit Funds</h2>
        <p className="text-gray-400 text-sm">Add money to your wallet to start investing.</p>
      </div>

      <div className="bg-[#151b2d] rounded-[32px] p-8 border border-white/5 space-y-6">
        <div>
          <label className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-3 block">Enter Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 font-bold text-xl">$</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-[#0a0f1d] border border-white/5 rounded-2xl py-4 pl-10 pr-4 text-2xl font-bold focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          <p className="text-[10px] text-gray-500 mt-2">Minimum deposit: $10.00</p>
        </div>

        <div className="space-y-3">
          <label className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1 block">Select Payment Method</label>
          {methods.map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                method === m.id ? 'bg-white/5 border-emerald-500/50' : 'bg-[#0a0f1d] border-white/5'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${m.color}`}>
                  <m.icon className="w-5 h-5" />
                </div>
                <span className="font-medium">{m.label}</span>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                method === m.id ? 'border-emerald-500 bg-emerald-500' : 'border-white/10'
              }`}>
                {method === m.id && <Check className="w-4 h-4 text-white" />}
              </div>
            </button>
          ))}
        </div>

        {method === 'crypto' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-emerald-500">
              <Info className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">USDT (TRC20) Address</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-black/20 rounded-lg p-3 text-[10px] break-all text-gray-300">
                {usdtAddress}
              </code>
              <button
                onClick={handleCopy}
                className="p-3 bg-emerald-500 rounded-lg text-white active:scale-95 transition-transform"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>
        )}

        <button className="w-full bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/20">
          Confirm Deposit
        </button>
      </div>
    </div>
  );
}
