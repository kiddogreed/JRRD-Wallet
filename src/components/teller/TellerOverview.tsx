import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Users, CreditCard, Clock, CheckCircle } from "lucide-react";
import type { User, Transaction } from "../../App";

type TellerOverviewProps = {
  currentUser: User;
  allUsers: User[];
  allTransactions: Transaction[];
};

export function TellerOverview({ currentUser, allUsers, allTransactions }: TellerOverviewProps) {
  const customers = allUsers.filter(u => u.role === 'customer');
  const todayTransactions = allTransactions.filter(t => 
    t.date === new Date().toISOString().split('T')[0]
  );
  const pendingTransactions = allTransactions.filter(t => t.status === 'pending');
  const processedByMe = allTransactions.filter(t => t.processedBy === currentUser.id);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Teller Overview</h1>
        <p className="text-muted-foreground">Welcome back, {currentUser.name.split(' ')[0]}! Here's today's summary</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Total Customers</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-blue-600">{customers.length}</div>
            <p className="text-muted-foreground">Active accounts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Today's Transactions</CardTitle>
            <CreditCard className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600">{todayTransactions.length}</div>
            <p className="text-muted-foreground">Processed today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Pending Requests</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-orange-600">{pendingTransactions.length}</div>
            <p className="text-muted-foreground">Awaiting processing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>My Transactions</CardTitle>
            <CheckCircle className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-purple-600">{processedByMe.length}</div>
            <p className="text-muted-foreground">Processed by me</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Transaction Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pendingTransactions.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No pending transactions</p>
            ) : (
              pendingTransactions.slice(0, 5).map((transaction) => {
                const customer = allUsers.find(u => u.id === transaction.userId);
                return (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${
                        transaction.type === 'deposit' 
                          ? 'bg-green-100 text-green-600' 
                          : 'bg-red-100 text-red-600'
                      }`}>
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <div>
                        <p>{customer?.name || 'Unknown Customer'}</p>
                        <p className="text-muted-foreground">{transaction.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${
                        transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'deposit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                      </p>
                      <Badge variant="outline" className="text-orange-600 border-orange-600">
                        Pending
                      </Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {processedByMe.slice(0, 5).map((transaction) => {
              const customer = allUsers.find(u => u.id === transaction.userId);
              return (
                <div key={transaction.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${
                      transaction.type === 'deposit' 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-red-100 text-red-600'
                    }`}>
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <div>
                      <p>{customer?.name || 'Unknown Customer'}</p>
                      <p className="text-muted-foreground">{transaction.description}</p>
                      <p className="text-muted-foreground">
                        {new Date(transaction.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium ${
                      transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'deposit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                    </p>
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      Completed
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}