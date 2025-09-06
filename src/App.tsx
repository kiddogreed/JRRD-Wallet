import { useState, useEffect } from "react";
import { LoginView } from "./components/auth/LoginView";
import { RegisterView } from "./components/auth/RegisterView";
import { CustomerDashboard } from "./components/dashboards/CustomerDashboard";
import { TellerDashboard } from "./components/dashboards/TellerDashboard";
import { AdminDashboard } from "./components/dashboards/AdminDashboard";

export type UserRole = 'customer' | 'teller' | 'admin';

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  profilePicture?: string;
  balance: number;
  role: UserRole;
  createdAt: string;
  isActive: boolean;
};

export type Transaction = {
  id: string;
  userId: string;
  type: 'deposit' | 'withdraw' | 'transfer';
  amount: number;
  description: string;
  date: string;
  balance: number;
  processedBy?: string; // ID of teller who processed
  status: 'pending' | 'completed' | 'rejected';
};

export type AuthState = {
  isAuthenticated: boolean;
  user: User | null;
};

const initialUsers: User[] = [
  {
    id: "admin-1",
    name: "Admin User",
    email: "admin@securebank.com",
    phone: "+1 (555) 000-0001",
    address: "SecureBank HQ, 100 Banking St, Finance City, USA",
    balance: 0,
    role: 'admin',
    createdAt: new Date().toISOString(),
    isActive: true
  },
  {
    id: "teller-1",
    name: "Jane Smith",
    email: "jane.smith@securebank.com",
    phone: "+1 (555) 000-0002",
    address: "SecureBank Branch 1, 200 Main St, Banking Town, USA",
    balance: 0,
    role: 'teller',
    createdAt: new Date().toISOString(),
    isActive: true
  },
  {
    id: "customer-1",
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+1 (555) 123-4567",
    address: "123 Main St, Anytown, USA 12345",
    balance: 2500.75,
    role: 'customer',
    createdAt: new Date().toISOString(),
    isActive: true
  }
];

const initialTransactions: Transaction[] = [
  {
    id: "1",
    userId: "customer-1",
    type: "deposit",
    amount: 1000,
    description: "Salary deposit",
    date: "2025-01-05",
    balance: 2500.75,
    status: "completed",
    processedBy: "teller-1"
  },
  {
    id: "2",
    userId: "customer-1",
    type: "withdraw",
    amount: 150,
    description: "ATM withdrawal",
    date: "2025-01-03",
    balance: 1500.75,
    status: "completed"
  }
];

export default function App() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null
  });
  const [currentView, setCurrentView] = useState<'login' | 'register'>('login');
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);

  // Load auth state from localStorage on mount
  useEffect(() => {
    const savedAuth = localStorage.getItem('bankingAuth');
    const savedUsers = localStorage.getItem('bankingUsers');
    const savedTransactions = localStorage.getItem('bankingTransactions');
    
    if (savedAuth) {
      const parsedAuth = JSON.parse(savedAuth);
      setAuthState(parsedAuth);
    }
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    }
    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('bankingAuth', JSON.stringify(authState));
  }, [authState]);

  useEffect(() => {
    localStorage.setItem('bankingUsers', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bankingTransactions', JSON.stringify(transactions));
  }, [transactions]);

  const login = (email: string, password: string): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simple authentication - in real app, this would be handled by backend
        const user = users.find(u => u.email === email && u.isActive);
        
        if (user && (
          (email === "admin@securebank.com" && password === "admin123") ||
          (email === "jane.smith@securebank.com" && password === "teller123") ||
          (email === "john.doe@example.com" && password === "customer123") ||
          password === "demo123" // Generic password for demo
        )) {
          setAuthState({ isAuthenticated: true, user });
          resolve(user);
        } else {
          reject(new Error("Invalid credentials"));
        }
      }, 1000);
    });
  };

  const register = (userData: Omit<User, 'id' | 'createdAt' | 'isActive' | 'balance'>): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Check if email already exists
        if (users.some(u => u.email === userData.email)) {
          reject(new Error("Email already registered"));
          return;
        }

        const newUser: User = {
          ...userData,
          id: `customer-${Date.now()}`,
          balance: 0,
          role: 'customer', // New registrations are always customers
          createdAt: new Date().toISOString(),
          isActive: true
        };

        setUsers(prev => [...prev, newUser]);
        setAuthState({ isAuthenticated: true, user: newUser });
        resolve(newUser);
      }, 1000);
    });
  };

  const logout = () => {
    setAuthState({ isAuthenticated: false, user: null });
    localStorage.removeItem('bankingAuth');
  };

  const updateUser = (userId: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, ...updates } : user
    ));
    
    // Update auth state if current user is being updated
    if (authState.user?.id === userId) {
      setAuthState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, ...updates } : null
      }));
    }
  };

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString()
    };

    setTransactions(prev => [newTransaction, ...prev]);
    
    // Update user balance
    if (transaction.status === 'completed') {
      updateUser(transaction.userId, { balance: transaction.balance });
    }
    
    return newTransaction;
  };

  if (!authState.isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        {currentView === 'login' ? (
          <LoginView 
            onLogin={login}
            onSwitchToRegister={() => setCurrentView('register')}
          />
        ) : (
          <RegisterView 
            onRegister={register}
            onSwitchToLogin={() => setCurrentView('login')}
          />
        )}
      </div>
    );
  }

  const currentUser = authState.user!;

  // Render dashboard based on user role
  switch (currentUser.role) {
    case 'customer':
      return (
        <CustomerDashboard
          user={currentUser}
          transactions={transactions.filter(t => t.userId === currentUser.id)}
          onUpdateUser={(updates) => updateUser(currentUser.id, updates)}
          onAddTransaction={addTransaction}
          onLogout={logout}
        />
      );
    case 'teller':
      return (
        <TellerDashboard
          currentUser={currentUser}
          allUsers={users}
          allTransactions={transactions}
          onUpdateUser={updateUser}
          onAddTransaction={addTransaction}
          onLogout={logout}
        />
      );
    case 'admin':
      return (
        <AdminDashboard
          currentUser={currentUser}
          allUsers={users}
          allTransactions={transactions}
          onUpdateUser={updateUser}
          onAddTransaction={addTransaction}
          onLogout={logout}
        />
      );
    default:
      return <div>Invalid user role</div>;
  }
}