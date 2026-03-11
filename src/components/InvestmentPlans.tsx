import { useState } from 'react';
import { UserProfile, InvestmentPlan } from '../types';
import { motion } from 'motion/react';
import { Rocket, Shield, Star, Zap, ChevronRight, Loader2, Check, AlertCircle } from 'lucide-react';
import { doc, collection, addDoc, serverTimestamp, runTransaction } from 'firebase/firestore';
import { db } from '../firebase';

const plans: InvestmentPlan[] = [
  {
    id: 'starter',
    name: 'Starter Plan',
    minInvest: 10,
    maxInvest: 99,
    profitPercentage: 110,
    durationDays: 30,
  },
  {
    id: 'pro',
    name: 'Pro Plan',
    minInvest: 100,
    maxInvest: 999,
    profitPercentage: 115,
    durationDays: 30,
  },
  {
    id: 'vip',
    name: 'VIP Plan',
    minInvest: 1000,
    profitPercentage: 120,
    durationDays: 30,
  },
];

interface InvestmentPlansProps {
  profile: UserProfile | null;
}

export default function InvestmentPlans({ profile }: InvestmentPlansProps) {
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleInvest = async () => {
    if (!profile || !selectedPlan || !amount) return;
    const investAmount = parseFloat(amount);

    if (investAmount < selectedPlan.minInvest || (selectedPlan.maxInvest && investAmount > selectedPlan.maxInvest)) {
      setError(`Amount must be between $${selectedPlan.minInvest} and $${selectedPlan.maxInvest || '∞'}`);
      return;
    }

    if (investAmount > profile.totalBalance) {
      setError('Insufficient balance');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const userRef = doc(db, 'users', profile.uid);

      await runTransaction(db, async (transaction) => {
        const userSnap = await transaction.get(userRef);
        if (!userSnap.exists()) throw new Error("User profile not found");

        const currentBalance = userSnap.data().totalBalance;
        if (currentBalance < investAmount) throw new Error("Insufficient balance");

        transaction.update(userRef, {
          totalBalance: currentBalance - investAmount,
          activeInvestments: (userSnap.data().activeInvestments || 0) + 1
        });

        const investmentData = {
          userId: profile.uid,
          planId: selectedPlan.id,
          planName: selectedPlan.name,
          amount: investAmount,
          startDate: serverTimestamp(),
          endDate: Date.now() + selectedPlan.durationDays * 24 * 60 * 60 * 1000,
          status: 'active',
        };

        const transactionData = {
          userId: profile.uid,
          type: 'invest',
          amount: investAmount,
          status: 'completed',
          timestamp: serverTimestamp(),
          details: `Invested in ${selectedPlan.name}`,
        };

        const investRef = doc(collection(db, 'investments'));
        const txRef = doc(collection(db, 'transactions'));
        
        transaction.set(investRef, investmentData);
        transaction.set(txRef, transactionData);
      });

      setSuccess(true);
      setAmount('');
      setSelectedPlan(null);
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
        <h2 className="text-2xl font-bold mb-2">Investment Plans</h2>
        <p className="text-gray-400 text-sm">Choose a plan and start growing your money.</p>
      </div>

      <div className="space-y-4">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => setSelectedPlan(plan)}
            className={`bg-[#151b2d] rounded-[24px] p-6 border transition-all cursor-pointer relative overflow-hidden group ${
              selectedPlan?.id === plan.id ? 'border-emerald-500 bg-emerald-500/5' : 'border-white/5 hover:border-white/20'
            }`}
          >
            <div className="flex justify-between items-center relative z-10">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  plan.id === 'starter' ? 'bg-blue-500/10 text-blue-500' :
                  plan.id === 'pro' ? 'bg-emerald-500/10 text-emerald-500' :
                  'bg-purple-500/10 text-purple-500'
                }`}>
                  {plan.id === 'starter' ? <Zap className="w-6 h-6" /> :
                   plan.id === 'pro' ? <Rocket className="w-6 h-6" /> :
                   <Star className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{plan.name}</h3>
                  <p className="text-xs text-gray-400">
                    Invest: ${plan.minInvest}{plan.maxInvest ? ` - $${plan.maxInvest}` : '+'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-xl font-bold ${
                  plan.id === 'starter' ? 'text-blue-500' :
                  plan.id === 'pro' ? 'text-emerald-500' :
                  'text-purple-500'
                }`}>
                  +{plan.profitPercentage}%
                </p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">Monthly Profit</p>
              </div>
            </div>
            
            <div className="mt-6 flex items-center justify-between">
              <div className="flex gap-4">
                <div className="text-center">
                  <p className="text-[10px] text-gray-500 uppercase mb-1">Duration</p>
                  <p className="text-sm font-medium">{plan.durationDays} Days</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-gray-500 uppercase mb-1">Risk Level</p>
                  <p className="text-sm font-medium text-emerald-500">Low</p>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                selectedPlan?.id === plan.id ? 'border-emerald-500 bg-emerald-500' : 'border-white/10'
              }`}>
                {selectedPlan?.id === plan.id && <Check className="w-4 h-4 text-white" />}
              </div>
            </div>

            {/* Background Accent */}
            <div className={`absolute top-0 right-0 w-24 h-24 blur-3xl opacity-10 rounded-full -mr-12 -mt-12 ${
              plan.id === 'starter' ? 'bg-blue-500' :
              plan.id === 'pro' ? 'bg-emerald-500' :
              'bg-purple-500'
            }`} />
          </motion.div>
        ))}
      </div>

      {selectedPlan && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#151b2d] rounded-[32px] p-6 border border-emerald-500/30 space-y-4"
        >
          <div>
            <label className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-3 block">Investment Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 font-bold text-xl">$</span>
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#0a0f1d] border border-white/5 rounded-2xl py-4 pl-10 pr-4 text-2xl font-bold focus:outline-none focus:border-emerald-500/50"
              />
            </div>
            {error && <p className="text-red-500 text-[10px] mt-2 font-bold">{error}</p>}
          </div>

          <button 
            onClick={handleInvest}
            disabled={loading || !amount}
            className="w-full bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Investment'}
          </button>
        </motion.div>
      )}

      {success && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-3 text-emerald-500"
        >
          <Check className="w-5 h-5" />
          <span className="text-sm font-bold">Investment successful! Your money is now growing.</span>
        </motion.div>
      )}
    </div>
  );
}
