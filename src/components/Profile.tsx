import { UserProfile } from '../types';
import { auth, db } from '../firebase';
import { signOut, updatePassword, updateEmail } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Shield, 
  Lock, 
  HelpCircle, 
  LogOut, 
  ChevronRight, 
  Copy, 
  Check, 
  Users,
  MessageSquare,
  Mail,
  X,
  Loader2
} from 'lucide-react';
import { useState } from 'react';

export default function Profile({ profile }: { profile: UserProfile | null }) {
  const [copied, setCopied] = useState(false);
  const [modalType, setModalType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Form states
  const [newName, setNewName] = useState(profile?.name || '');
  const [newEmail, setNewEmail] = useState(profile?.email || '');
  const [newPassword, setNewPassword] = useState('');

  if (!profile) return null;

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(profile.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdateProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, { name: newName });
      setSuccess('Profile updated successfully!');
      setTimeout(() => {
        setSuccess('');
        setModalType(null);
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPassword);
        setSuccess('Password changed successfully!');
        setNewPassword('');
        setTimeout(() => {
          setSuccess('');
          setModalType(null);
        }, 2000);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEmail = async () => {
    if (!newEmail || !newEmail.includes('@')) {
      setError('Please enter a valid email');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (auth.currentUser) {
        await updateEmail(auth.currentUser, newEmail);
        const userRef = doc(db, 'users', profile.uid);
        await updateDoc(userRef, { email: newEmail });
        setSuccess('Email updated successfully!');
        setTimeout(() => {
          setSuccess('');
          setModalType(null);
        }, 2000);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { id: 'info', icon: User, label: 'Personal Information', sub: 'Name, Email, Phone' },
    { id: 'email', icon: Mail, label: 'Change Email', sub: 'Update your email address' },
    { id: 'security', icon: Shield, label: 'Account Security', sub: '2FA, Login History' },
    { id: 'password', icon: Lock, label: 'Change Password', sub: 'Update your password' },
    { id: 'support', icon: HelpCircle, label: 'Support / Help', sub: 'Chat, Email support' },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="relative inline-block">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-blue-600 p-1 mx-auto mb-4">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.uid}`}
              className="w-full h-full rounded-full bg-[#0a0f1d]"
              alt="Avatar"
            />
          </div>
          <div className="absolute bottom-4 right-0 w-6 h-6 bg-emerald-500 rounded-full border-4 border-[#0a0f1d]" />
        </div>
        <h2 className="text-2xl font-bold">{profile.name}</h2>
        <div className="flex items-center justify-center gap-2">
          <p className="text-gray-500 text-sm">{profile.email}</p>
          {profile.email === 'sorafabrico24@gmail.com' && (
            <span className="bg-emerald-500/10 text-emerald-500 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
              ADMIN
            </span>
          )}
        </div>
      </div>

      {/* Referral Card */}
      <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-[32px] p-6 relative overflow-hidden shadow-xl shadow-blue-500/20">
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-white/70 mb-2">
            <Users className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Referral Program</span>
          </div>
          <h3 className="text-xl font-bold mb-4">Invite friends & earn 5%</h3>
          <div className="flex items-center gap-2 bg-white/10 rounded-2xl p-3 border border-white/10">
            <code className="flex-1 font-mono font-bold text-lg">{profile.referralCode}</code>
            <button
              onClick={handleCopyReferral}
              className="bg-white text-blue-600 p-2 rounded-xl active:scale-95 transition-transform"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <Users className="absolute bottom-0 right-0 w-32 h-32 text-white/10 -mr-8 -mb-8" />
      </div>

      {/* Menu List */}
      <div className="bg-[#151b2d] rounded-[32px] overflow-hidden border border-white/5">
        {menuItems.map((item, index) => (
          <button
            key={index}
            onClick={() => setModalType(item.id)}
            className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400">
                <item.icon className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="font-bold text-sm">{item.label}</p>
                <p className="text-[10px] text-gray-500">{item.sub}</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-700" />
          </button>
        ))}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {modalType && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalType(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 100, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 100, scale: 0.95 }}
              className="relative w-full max-w-md bg-[#151b2d] rounded-[32px] p-8 border border-white/10 shadow-2xl"
            >
              <button
                onClick={() => setModalType(null)}
                className="absolute top-6 right-6 text-gray-500 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>

              {modalType === 'info' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Personal Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-2 block">Full Name</label>
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full bg-[#0a0f1d] border border-white/5 rounded-2xl py-4 px-4 focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-2 block">Email Address</label>
                      <input
                        type="email"
                        value={profile.email}
                        disabled
                        className="w-full bg-[#0a0f1d]/50 border border-white/5 rounded-2xl py-4 px-4 text-gray-500 cursor-not-allowed"
                      />
                    </div>
                  </div>
                  {error && <p className="text-red-500 text-xs">{error}</p>}
                  {success && <p className="text-emerald-500 text-xs">{success}</p>}
                  <button
                    onClick={handleUpdateProfile}
                    disabled={loading}
                    className="w-full bg-emerald-500 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Changes'}
                  </button>
                </div>
              )}

              {modalType === 'email' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Change Email</h3>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-2 block">New Email Address</label>
                    <input
                      type="email"
                      placeholder="Enter new email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full bg-[#0a0f1d] border border-white/5 rounded-2xl py-4 px-4 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                  {error && <p className="text-red-500 text-xs">{error}</p>}
                  {success && <p className="text-emerald-500 text-xs">{success}</p>}
                  <button
                    onClick={handleUpdateEmail}
                    disabled={loading}
                    className="w-full bg-emerald-500 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Email'}
                  </button>
                </div>
              )}

              {modalType === 'password' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold">Change Password</h3>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-2 block">New Password</label>
                    <input
                      type="password"
                      placeholder="Min 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-[#0a0f1d] border border-white/5 rounded-2xl py-4 px-4 focus:outline-none focus:border-blue-500/50"
                    />
                  </div>
                  {error && <p className="text-red-500 text-xs">{error}</p>}
                  {success && <p className="text-emerald-500 text-xs">{success}</p>}
                  <button
                    onClick={handleChangePassword}
                    disabled={loading}
                    className="w-full bg-blue-500 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Password'}
                  </button>
                </div>
              )}

              {(modalType === 'security' || modalType === 'support') && (
                <div className="text-center py-10">
                  <HelpCircle className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                  <h3 className="text-lg font-bold mb-2">Coming Soon</h3>
                  <p className="text-gray-500 text-sm">This feature is being implemented and will be available shortly.</p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Support Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <button className="bg-[#151b2d] rounded-2xl p-4 flex items-center justify-center gap-2 border border-white/5 hover:bg-white/5 transition-colors">
          <MessageSquare className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-bold">Live Chat</span>
        </button>
        <button className="bg-[#151b2d] rounded-2xl p-4 flex items-center justify-center gap-2 border border-white/5 hover:bg-white/5 transition-colors">
          <Mail className="w-4 h-4 text-blue-500" />
          <span className="text-xs font-bold">Email Us</span>
        </button>
      </div>

      <button
        onClick={() => signOut(auth)}
        className="w-full flex items-center justify-center gap-2 text-red-500 font-bold py-4 rounded-2xl border border-red-500/20 hover:bg-red-500/5 transition-colors"
      >
        <LogOut className="w-5 h-5" />
        Logout
      </button>
    </div>
  );
}
