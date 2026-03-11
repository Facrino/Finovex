import { useState } from 'react';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { Copy, Check, Info, Wallet, CreditCard, Smartphone, Loader2 } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export default function Deposit({ profile }: { profile: UserProfile | null }) {
  const [amount, setAmount] = useState('10.00');
  const [copied, setCopied] = useState(false);
  const [method, setMethod] = useState('btc');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const paymentDetails = {
    btc: { address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', label: 'BTC Address' },
    binance: { address: 'binance_pay_id_12345678', label: 'Binance Pay ID' },
    skrill: { address: 'payments@finovex.com', label: 'Skrill Email' },
    card: { address: 'Redirecting to secure gateway...', label: 'Payment Link' }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeposit = async () => {
    if (!profile || !amount || parseFloat(amount) < 10) return;
    setLoading(true);
    try {
      const transaction = {
        userId: profile.uid,
        type: 'deposit',
        amount: parseFloat(amount),
        status: 'pending',
        timestamp: serverTimestamp(),
        details: `Deposit via ${method.toUpperCase()}`,
      };

      await addDoc(collection(db, 'transactions'), transaction);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Deposit error:", error);
    } finally {
      setLoading(false);
    }
  };

  const methods = [
    { id: 'btc', icon: Wallet, label: 'Bitcoin (BTC)', color: 'text-orange-500' },
    { id: 'binance', icon: Smartphone, label: 'Binance Pay', color: 'text-yellow-500' },
    { id: 'skrill', icon: CreditCard, label: 'Skrill', color: 'text-purple-500' },
    { id: 'card', icon: CreditCard, label: 'Credit Card', color: 'text-blue-500' },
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

        {method && (
          <motion.div
            key={method}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-emerald-500">
              <Info className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">
                {paymentDetails[method as keyof typeof paymentDetails].label}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-black/20 rounded-lg p-3 text-[10px] break-all text-gray-300">
                {paymentDetails[method as keyof typeof paymentDetails].address}
              </code>
              {method !== 'card' && (
                <button
                  onClick={() => handleCopy(paymentDetails[method as keyof typeof paymentDetails].address)}
                  className="p-3 bg-emerald-500 rounded-lg text-white active:scale-95 transition-transform"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              )}
            </div>
          </motion.div>
        )}

        <button 
          onClick={handleDeposit}
          disabled={loading || success}
          className="w-full bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : success ? <Check className="w-5 h-5" /> : 'Confirm Deposit'}
        </button>
      </div>
      {success && (
        <motion.p 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="text-center text-emerald-500 text-sm font-bold mt-4"
        >
          Deposit request sent! Please wait for confirmation.
        </motion.p>
      )}
    </div>
  );
}
