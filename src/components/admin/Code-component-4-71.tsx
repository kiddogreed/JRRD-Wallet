import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Users, CreditCard, AlertTriangle, TrendingUp } from "lucide-react";
import type { User, Transaction } from "../../App";

type AdminOverviewProps = {
  currentUser: User;
  allUsers: User[];
  allTransactions: Transaction[];
};

export function AdminOverview({ currentUser, allUsers, allTransactions }: AdminOverviewProps) {
  const customers = allUsers.filter(u => u.role === 'customer');
  const tellers = allUsers.filter(u => u.role === 'teller');
  const admins = allUsers.filter(u => u.role === 'admin');
  const activeUsers = allUsers.filter(u => u.isActive);
  const pendingTransactions = allTransactions.filter(t => t.status === 'pending');
  const completedTransactions = allTransactions.filter(t => t.status === 'completed');
  
  const totalBalance = customers.reduce((sum, user) => sum + user.balance, 0);
  const todayTransactions = allTransactions.filter(t => 
    t.date === new Date().toISOString().split('T')[0]
  );

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>System Overview</h1>
        <p className="text-muted-foreground">Welcome back, {currentUser.name.split(' ')[0]}! Here's your system summary</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Total Users</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-blue-600">{allUsers.length}</div>
            <p className="text-muted-foreground">{activeUsers.length} active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Total Transactions</CardTitle>
            <CreditCard className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600">{allTransactions.length}</div>
            <p className="text-muted-foreground">{todayTransactions.length} today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Pending Requests</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-orange-600">{pendingTransactions.length}</div>
            <p className="text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Total Balance</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-purple-600">
              ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-muted-foreground">All accounts</p>
          </CardContent>
        </Card>
      </div>

      {/* User Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl mb-2">{customers.length}</div>
            <p className="text-muted-foreground">Active customer accounts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tellers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl mb-2">{tellers.length}</div>
            <p className="text-muted-foreground">Staff members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Administrators</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl mb-2">{admins.length}</div>
            <p className="text-muted-foreground">System administrators</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {allTransactions.slice(0, 5).map((transaction) => {
                const user = allUsers.find(u => u.id === transaction.userId);
                return (
                  <div key={transaction.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${
                        transaction.type === 'deposit' 
                          ? 'bg-green-100 text-green-600' 
                          : 'bg-red-100 text-red-600'
                      }`}>
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium">{user?.name || 'Unknown User'}</p>
                        <p className="text-muted-foreground">{transaction.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${
                        transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'deposit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                      </p>
                      <Badge variant={
                        transaction.status === 'completed' ? 'default' :
                        transaction.status === 'pending' ? 'secondary' : 'destructive'
                      }>
                        {transaction.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingTransactions.length > 0 && (
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <p className="font-medium text-orange-800">Pending Transactions</p>
                  </div>
                  <p className="text-orange-700 mt-1">
                    {pendingTransactions.length} transactions awaiting approval
                  </p>
                </div>
              )}
              
              {allUsers.filter(u => !u.isActive).length > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-red-600" />
                    <p className="font-medium text-red-800">Inactive Users</p>
                  </div>
                  <p className="text-red-700 mt-1">
                    {allUsers.filter(u => !u.isActive).length} inactive user accounts
                  </p>
                </div>
              )}
              
              {pendingTransactions.length === 0 && allUsers.filter(u => !u.isActive).length === 0 && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <p className="font-medium text-green-800">All Systems Normal</p>
                  </div>
                  <p className="text-green-700 mt-1">
                    No issues requiring attention
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}