import { useState } from "react";
import { DashboardView } from "../DashboardView";
import { TransactionView } from "../TransactionView";
import { ProfileView } from "../ProfileView";
import { QRCodeView } from "../QRCodeView";
import { CustomerSidebar } from "../sidebars/CustomerSidebar";
import type { User, Transaction } from "../../App";

type CustomerDashboardProps = {
  user: User;
  transactions: Transaction[];
  onUpdateUser: (updates: Partial<User>) => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => Transaction;
  onLogout: () => void;
};

export function CustomerDashboard({ 
  user, 
  transactions, 
  onUpdateUser, 
  onAddTransaction, 
  onLogout 
}: CustomerDashboardProps) {
  const [currentView, setCurrentView] = useState<'dashboard' | 'transactions' | 'profile' | 'qr'>('dashboard');

  const handleAddTransaction = (type: 'deposit' | 'withdraw', amount: number, description: string) => {
    const newBalance = type === 'deposit' ? user.balance + amount : user.balance - amount;
    
    if (type === 'withdraw' && newBalance < 0) {
      throw new Error('Insufficient funds');
    }

    return onAddTransaction({
      userId: user.id,
      type,
      amount,
      description,
      date: new Date().toISOString().split('T')[0],
      balance: newBalance,
      status: 'pending' // Customer transactions start as pending
    });
  };

  return (
    <div className="flex h-screen bg-background">
      <CustomerSidebar 
        currentView={currentView} 
        onViewChange={setCurrentView}
        user={user}
        onLogout={onLogout}
      />
      
      <main className="flex-1 overflow-auto">
        {currentView === 'dashboard' && (
          <DashboardView 
            user={user} 
            transactions={transactions.slice(0, 5)} 
            onViewChange={setCurrentView}
          />
        )}
        {currentView === 'transactions' && (
          <TransactionView 
            user={user}
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
          />
        )}
        {currentView === 'profile' && (
          <ProfileView 
            user={user}
            onUpdateUser={onUpdateUser}
          />
        )}
        {currentView === 'qr' && (
          <QRCodeView user={user} />
        )}
      </main>
    </div>
  );
}