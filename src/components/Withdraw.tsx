import { useState } from 'react';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { Wallet, ArrowRight, AlertCircle, Loader2, Check, CreditCard, Smartphone } from 'lucide-react';
import { doc, collection, addDoc, serverTimestamp, runTransaction } from 'firebase/firestore';
import { db } from '../firebase';

export default function Withdraw({ profile }: { profile: UserProfile | null }) {
  const [amount, setAmount] = useState('');
  const [address, setAddress] = useState('');
  const [method, setMethod] = useState('btc');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!profile) return null;

  const methods = [
    { id: 'btc', icon: Wallet, label: 'Bitcoin (BTC)', color: 'text-orange-500', placeholder: 'Enter BTC Address' },
    { id: 'binance', icon: Smartphone, label: 'Binance Pay', color: 'text-yellow-500', placeholder: 'Enter Binance Pay ID' },
    { id: 'skrill', icon: CreditCard, label: 'Skrill', color: 'text-purple-500', placeholder: 'Enter Skrill Email' },
    { id: 'card', icon: CreditCard, label: 'Credit Card', color: 'text-blue-500', placeholder: 'Enter Card Number / IBAN' },
  ];

  const handleWithdraw = async () => {
    if (!profile || !amount || !address) return;
    const withdrawAmount = parseFloat(amount);
    
    if (withdrawAmount < 11) {
      setError('Minimum withdrawal is $11.00');
      return;
    }

    if (withdrawAmount > profile.totalBalance) {
      setError('Insufficient balance');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const userRef = doc(db, 'users', profile.uid);

      // Atomic update of balance and creation of transaction
      await runTransaction(db, async (transaction) => {
        const userSnap = await transaction.get(userRef);
        if (!userSnap.exists()) throw new Error("User profile not found");
        
        const currentBalance = userSnap.data().totalBalance;
        if (currentBalance < withdrawAmount) throw new Error("Insufficient balance");

        transaction.update(userRef, {
          totalBalance: currentBalance - withdrawAmount
        });

        const txData = {
          userId: profile.uid,
          type: 'withdraw',
          amount: withdrawAmount,
          status: 'pending',
          timestamp: serverTimestamp(),
          details: `Withdraw via ${method.toUpperCase()} to ${address}`,
        };

        const txRef = doc(collection(db, 'transactions'));
        transaction.set(txRef, txData);
      });

      setSuccess(true);
      setAmount('');
      setAddress('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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

        <div className="space-y-3">
          <label className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1 block">Select Withdrawal Method</label>
          <div className="grid grid-cols-1 gap-2">
            {methods.map((m) => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                  method === m.id ? 'bg-white/5 border-blue-500/50' : 'bg-[#0a0f1d] border-white/5'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${m.color}`}>
                    <m.icon className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-sm">{m.label}</span>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  method === m.id ? 'border-blue-500 bg-blue-500' : 'border-white/10'
                }`}>
                  {method === m.id && <Check className="w-3 h-3 text-white" />}
                </div>
              </button>
            ))}
          </div>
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
          <label className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-3 block">
            {methods.find(m => m.id === method)?.label} Details
          </label>
          <input
            type="text"
            placeholder={methods.find(m => m.id === method)?.placeholder}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-[#0a0f1d] border border-white/5 rounded-2xl py-4 px-4 text-sm focus:outline-none focus:border-blue-500/50"
          />
        </div>

        {error && <p className="text-red-500 text-xs font-bold">{error}</p>}

        <button 
          onClick={handleWithdraw}
          disabled={loading || success}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : success ? <Check className="w-5 h-5" /> : 'Withdraw Now'}
          {!loading && !success && <ArrowRight className="w-5 h-5" />}
        </button>
      </div>
      
      {success && (
        <motion.p 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="text-center text-emerald-500 text-sm font-bold"
        >
          Withdrawal request successful!
        </motion.p>
      )}

      <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4">
        <p className="text-xs text-blue-400 leading-relaxed">
          Withdrawals are processed within 24 hours. Please double-check your details before confirming.
        </p>
      </div>
    </div>
  );
}
