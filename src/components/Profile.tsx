import { UserProfile } from '../types';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { motion } from 'motion/react';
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
  Mail
} from 'lucide-react';
import { useState } from 'react';

export default function Profile({ profile }: { profile: UserProfile | null }) {
  const [copied, setCopied] = useState(false);

  if (!profile) return null;

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(profile.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const menuItems = [
    { icon: User, label: 'Personal Information', sub: 'Name, Email, Phone' },
    { icon: Shield, label: 'Account Security', sub: '2FA, Login History' },
    { icon: Lock, label: 'Change Password', sub: 'Update your password' },
    { icon: HelpCircle, label: 'Support / Help', sub: 'Chat, Email support' },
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
        <p className="text-gray-500 text-sm">{profile.email}</p>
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
