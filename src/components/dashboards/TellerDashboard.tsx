import { useState } from "react";
import { TellerSidebar } from "../sidebars/TellerSidebar";
import { TellerOverview } from "../teller/TellerOverview";
import { CustomerSearch } from "../teller/CustomerSearch";
import { TransactionProcessing } from "../teller/TransactionProcessing";
import { TellerProfile } from "../teller/TellerProfile";
import type { User, Transaction } from "../../App";

type TellerDashboardProps = {
  currentUser: User;
  allUsers: User[];
  allTransactions: Transaction[];
  onUpdateUser: (userId: string, updates: Partial<User>) => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => Transaction;
  onLogout: () => void;
};

export function TellerDashboard({ 
  currentUser, 
  allUsers, 
  allTransactions, 
  onUpdateUser, 
  onAddTransaction, 
  onLogout 
}: TellerDashboardProps) {
  const [currentView, setCurrentView] = useState<'overview' | 'search' | 'transactions' | 'profile'>('overview');

  return (
    <div className="flex h-screen bg-background">
      <TellerSidebar 
        currentView={currentView} 
        onViewChange={setCurrentView}
        user={currentUser}
        onLogout={onLogout}
      />
      
      <main className="flex-1 overflow-auto">
        {currentView === 'overview' && (
          <TellerOverview 
            currentUser={currentUser}
            allUsers={allUsers}
            allTransactions={allTransactions}
          />
        )}
        {currentView === 'search' && (
          <CustomerSearch 
            allUsers={allUsers.filter(u => u.role === 'customer')}
            allTransactions={allTransactions}
          />
        )}
        {currentView === 'transactions' && (
          <TransactionProcessing 
            currentUser={currentUser}
            allUsers={allUsers}
            allTransactions={allTransactions}
            onUpdateUser={onUpdateUser}
            onAddTransaction={onAddTransaction}
          />
        )}
        {currentView === 'profile' && (
          <TellerProfile 
            user={currentUser}
            onUpdateUser={(updates) => onUpdateUser(currentUser.id, updates)}
          />
        )}
      </main>
    </div>
  );
}