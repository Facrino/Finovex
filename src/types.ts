export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  totalBalance: number;
  totalProfit: number;
  activeInvestments: number;
  referralCode: string;
  referredBy?: string;
  createdAt: number;
  role?: 'user' | 'admin';
}

export interface InvestmentPlan {
  id: string;
  name: string;
  minInvest: number;
  maxInvest?: number;
  profitPercentage: number;
  durationDays: number;
}

export interface Investment {
  id: string;
  userId: string;
  planId: string;
  amount: number;
  startDate: number;
  endDate: number;
  status: 'active' | 'completed';
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'deposit' | 'invest' | 'profit' | 'withdraw' | 'referral_bonus';
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  timestamp: number;
  details?: string;
}
