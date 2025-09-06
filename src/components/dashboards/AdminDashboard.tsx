import { useState } from "react";
import { AdminSidebar } from "../sidebars/AdminSidebar";
import { AdminOverview } from "../admin/AdminOverview";
import { UserManagement } from "../admin/UserManagement";
import { TransactionManagement } from "../admin/TransactionManagement";
import { SystemReports } from "../admin/SystemReports";
import { AdminProfile } from "../admin/AdminProfile";
import type { User, Transaction } from "../../App";

type AdminDashboardProps = {
  currentUser: User;
  allUsers: User[];
  allTransactions: Transaction[];
  onUpdateUser: (userId: string, updates: Partial<User>) => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => Transaction;
  onLogout: () => void;
};

export function AdminDashboard({ 
  currentUser, 
  allUsers, 
  allTransactions, 
  onUpdateUser, 
  onAddTransaction, 
  onLogout 
}: AdminDashboardProps) {
  const [currentView, setCurrentView] = useState<'overview' | 'users' | 'transactions' | 'reports' | 'profile'>('overview');

  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar 
        currentView={currentView} 
        onViewChange={setCurrentView}
        user={currentUser}
        onLogout={onLogout}
      />
      
      <main className="flex-1 overflow-auto">
        {currentView === 'overview' && (
          <AdminOverview 
            currentUser={currentUser}
            allUsers={allUsers}
            allTransactions={allTransactions}
          />
        )}
        {currentView === 'users' && (
          <UserManagement 
            allUsers={allUsers}
            onUpdateUser={onUpdateUser}
          />
        )}
        {currentView === 'transactions' && (
          <TransactionManagement 
            allTransactions={allTransactions}
            allUsers={allUsers}
            onUpdateUser={onUpdateUser}
            onAddTransaction={onAddTransaction}
          />
        )}
        {currentView === 'reports' && (
          <SystemReports 
            allUsers={allUsers}
            allTransactions={allTransactions}
          />
        )}
        {currentView === 'profile' && (
          <AdminProfile 
            user={currentUser}
            onUpdateUser={(updates) => onUpdateUser(currentUser.id, updates)}
          />
        )}
      </main>
    </div>
  );
}