/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, getDocFromServer } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import InvestmentPlans from './components/InvestmentPlans';
import Deposit from './components/Deposit';
import Withdraw from './components/Withdraw';
import History from './components/History';
import Profile from './components/Profile';
import Admin from './components/Admin';
import Navigation from './components/Navigation';
import { Loader2, AlertTriangle } from 'lucide-react';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error Details:', JSON.stringify(errInfo, null, 2));
  return new Error(error instanceof Error ? error.message : "Database error");
}

// Error Boundary Component
function ErrorFallback({ error }: { error: Error }) {
  return (
    <div className="min-h-screen bg-[#0a0f1d] flex items-center justify-center p-6 text-center">
      <div className="bg-[#151b2d] p-8 rounded-[32px] border border-red-500/20 max-w-sm w-full">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Database Connection Error</h2>
        <p className="text-gray-400 text-sm mb-6">{error.message}</p>
        <div className="space-y-3">
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-emerald-500 text-white font-bold py-3 rounded-2xl"
          >
            Retry Connection
          </button>
          <button 
            onClick={() => auth.signOut()}
            className="w-full bg-white/5 text-gray-400 font-bold py-3 rounded-2xl border border-white/10"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Safety timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      if (loading) {
        console.warn("Loading timeout reached. Forcing UI...");
        setLoading(false);
      }
    }, 5000);

    // Test connection
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (err: any) {
        if (err.message?.includes('the client is offline')) {
          console.error("Firestore is offline. Check configuration.");
        }
      }
    };
    testConnection();

    let unsubProfile: (() => void) | null = null;

    console.log("Initializing Auth Listener...");
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log("Auth State Changed:", firebaseUser ? "User Logged In" : "No User");
      try {
        setUser(firebaseUser);
        if (firebaseUser) {
          const path = `users/${firebaseUser.uid}`;
          const profileRef = doc(db, 'users', firebaseUser.uid);
          
          console.log("Fetching profile for:", firebaseUser.uid);
          let profileSnap;
          try {
            profileSnap = await getDoc(profileRef);
          } catch (err) {
            throw handleFirestoreError(err, OperationType.GET, path);
          }

          if (profileSnap.exists()) {
            console.log("Profile found");
            setProfile(profileSnap.data() as UserProfile);
          } else {
            console.log("Creating new profile...");
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'User',
              email: firebaseUser.email || '',
              totalBalance: 0,
              totalProfit: 0,
              activeInvestments: 0,
              referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
              createdAt: Date.now(),
            };
            try {
              await setDoc(profileRef, newProfile);
            } catch (err) {
              throw handleFirestoreError(err, OperationType.WRITE, path);
            }
            setProfile(newProfile);
          }

          unsubProfile = onSnapshot(profileRef, (snapshot) => {
            if (snapshot.exists()) {
              setProfile(snapshot.data() as UserProfile);
            }
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, path);
          });
        } else {
          setProfile(null);
          if (unsubProfile) unsubProfile();
        }
      } catch (err: any) {
        setError(err);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      clearTimeout(timeout);
      unsubscribe();
      if (unsubProfile) unsubProfile();
    };
  }, [loading]);

  if (error) {
    return <ErrorFallback error={error} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0f1d] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard profile={profile} onNavigate={setCurrentPage} />;
      case 'invest': return <InvestmentPlans profile={profile} />;
      case 'deposit': return <Deposit profile={profile} />;
      case 'withdraw': return <Withdraw profile={profile} />;
      case 'history': return <History profile={profile} />;
      case 'profile': return <Profile profile={profile} />;
      case 'admin': return <Admin />;
      default: return <Dashboard profile={profile} onNavigate={setCurrentPage} />;
    }
  };

  const isAdmin = user?.email === 'sorafabrico24@gmail.com';

  return (
    <div className="min-h-screen bg-[#0a0f1d] text-white pb-24">
      <div className="max-w-md mx-auto px-4 pt-6">
        {renderPage()}
      </div>
      <Navigation 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        isAdmin={isAdmin}
      />
    </div>
  );
}

