import { useState, useEffect } from 'react';
import { UserProfile, Transaction } from '../types';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { motion } from 'motion/react';
import { ArrowUpRight, ArrowDownLeft, TrendingUp, Wallet, Gift, Clock } from 'lucide-react';

export default function History({ profile }: { profile: UserProfile | null }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', profile.uid),
      orderBy('timestamp', 'desc')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Transaction));
      setTransactions(txs);
      setLoading(false);
    }, (error) => {
      console.error("History error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'deposit': return { icon: ArrowDownLeft, color: 'text-emerald-500', bg: 'bg-emerald-500/10' };
      case 'withdraw': return { icon: ArrowUpRight, color: 'text-red-500', bg: 'bg-red-500/10' };
      case 'invest': return { icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-500/10' };
      case 'profit': return { icon: Wallet, color: 'text-purple-500', bg: 'bg-purple-500/10' };
      case 'referral_bonus': return { icon: Gift, color: 'text-yellow-500', bg: 'bg-yellow-500/10' };
      default: return { icon: Clock, color: 'text-gray-500', bg: 'bg-gray-500/10' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">Transaction History</h2>
        <p className="text-gray-400 text-sm">Track all your financial activities here.</p>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-20 bg-[#151b2d] rounded-3xl border border-white/5">
            <Clock className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500">No transactions found yet.</p>
          </div>
        ) : (
          transactions.map((tx, index) => {
            const { icon: Icon, color, bg } = getIcon(tx.type);
            return (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-[#151b2d] rounded-2xl p-4 border border-white/5 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center ${color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm capitalize">{tx.type.replace('_', ' ')}</h4>
                    <p className="text-[10px] text-gray-500">
                      {tx.timestamp ? new Date(tx.timestamp).toLocaleDateString() : 'Just now'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${tx.type === 'withdraw' ? 'text-red-500' : 'text-emerald-500'}`}>
                    {tx.type === 'withdraw' ? '-' : '+'}${tx.amount.toLocaleString()}
                  </p>
                  <p className={`text-[10px] uppercase tracking-wider font-bold ${
                    tx.status === 'completed' ? 'text-emerald-500/50' : 
                    tx.status === 'pending' ? 'text-yellow-500/50' : 'text-red-500/50'
                  }`}>
                    {tx.status}
                  </p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
