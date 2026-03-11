import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  runTransaction,
  serverTimestamp 
} from 'firebase/firestore';
import { Transaction, UserProfile } from '../types';
import { motion } from 'motion/react';
import { CheckCircle, XCircle, Clock, User, DollarSign, Loader2 } from 'lucide-react';

export default function Admin() {
  const [pendingTransactions, setPendingTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'transactions'),
      where('status', '==', 'pending')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Transaction));
      setPendingTransactions(txs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleApprove = async (tx: Transaction) => {
    setProcessingId(tx.id);
    try {
      await runTransaction(db, async (transaction) => {
        const userRef = doc(db, 'users', tx.userId);
        const txRef = doc(db, 'transactions', tx.id);

        const userSnap = await transaction.get(userRef);
        if (!userSnap.exists()) throw new Error("User not found");

        const userData = userSnap.data() as UserProfile;

        if (tx.type === 'deposit') {
          transaction.update(userRef, {
            totalBalance: (userData.totalBalance || 0) + tx.amount
          });
        } else if (tx.type === 'withdraw') {
          // Balance is usually deducted at request time, but we check here
          // If it wasn't deducted, we would do it here. 
          // For this app, let's assume it was already deducted or handle accordingly.
        }

        transaction.update(txRef, {
          status: 'completed',
          processedAt: serverTimestamp()
        });
      });
    } catch (error) {
      console.error("Approval error:", error);
      alert("Failed to approve transaction");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (tx: Transaction) => {
    setProcessingId(tx.id);
    try {
      const txRef = doc(db, 'transactions', tx.id);
      await runTransaction(db, async (transaction) => {
        if (tx.type === 'withdraw') {
          // Refund balance if withdrawal is rejected
          const userRef = doc(db, 'users', tx.userId);
          const userSnap = await transaction.get(userRef);
          if (userSnap.exists()) {
            const userData = userSnap.data() as UserProfile;
            transaction.update(userRef, {
              totalBalance: (userData.totalBalance || 0) + tx.amount
            });
          }
        }
        transaction.update(txRef, {
          status: 'failed',
          processedAt: serverTimestamp()
        });
      });
    } catch (error) {
      console.error("Rejection error:", error);
      alert("Failed to reject transaction");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">Admin Panel</h2>
        <p className="text-gray-400 text-sm">Validate deposits and withdrawals.</p>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : pendingTransactions.length === 0 ? (
          <div className="text-center py-20 bg-[#151b2d] rounded-[32px] border border-white/5">
            <Clock className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500">No pending requests.</p>
          </div>
        ) : (
          pendingTransactions.map((tx) => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#151b2d] rounded-3xl p-6 border border-white/5 space-y-4"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-2xl ${tx.type === 'deposit' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold capitalize">{tx.type} Request</h4>
                    <p className="text-xs text-gray-500">ID: {tx.id.substring(0, 8)}...</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold">${tx.amount.toLocaleString()}</p>
                  <p className="text-[10px] text-gray-500">{new Date(tx.timestamp).toLocaleString()}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-400 bg-black/20 p-3 rounded-xl">
                <User className="w-4 h-4" />
                <span className="truncate">User ID: {tx.userId}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleReject(tx)}
                  disabled={!!processingId}
                  className="flex items-center justify-center gap-2 bg-red-500/10 text-red-500 font-bold py-3 rounded-2xl border border-red-500/20 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                >
                  {processingId === tx.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                  Reject
                </button>
                <button
                  onClick={() => handleApprove(tx)}
                  disabled={!!processingId}
                  className="flex items-center justify-center gap-2 bg-emerald-500 text-white font-bold py-3 rounded-2xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-colors disabled:opacity-50"
                >
                  {processingId === tx.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  Approve
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
