import { UserProfile, InvestmentPlan } from '../types';
import { motion } from 'motion/react';
import { Rocket, Shield, Star, Zap, ChevronRight } from 'lucide-react';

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
            className="bg-[#151b2d] rounded-[24px] p-6 border border-white/5 relative overflow-hidden group hover:border-emerald-500/30 transition-colors cursor-pointer"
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
              <button className="bg-white/5 hover:bg-white/10 p-2 rounded-xl transition-colors">
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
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

      <button className="w-full bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/20 mt-4">
        Invest Now
      </button>
    </div>
  );
}
