import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { BarChart3, Users, CreditCard, TrendingUp, Download } from "lucide-react";
import { Button } from "../ui/button";
import { toast } from "sonner@2.0.3";
import type { User, Transaction } from "../../App";

type SystemReportsProps = {
  allUsers: User[];
  allTransactions: Transaction[];
};

export function SystemReports({ allUsers, allTransactions }: SystemReportsProps) {
  const customers = allUsers.filter(u => u.role === 'customer');
  const tellers = allUsers.filter(u => u.role === 'teller');
  const admins = allUsers.filter(u => u.role === 'admin');
  
  const completedTransactions = allTransactions.filter(t => t.status === 'completed');
  const pendingTransactions = allTransactions.filter(t => t.status === 'pending');
  
  const totalDeposits = completedTransactions
    .filter(t => t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalWithdrawals = completedTransactions
    .filter(t => t.type === 'withdraw')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalBalance = customers.reduce((sum, user) => sum + user.balance, 0);
  
  // Get current month transactions
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const thisMonthTransactions = completedTransactions.filter(t => {
    const transactionDate = new Date(t.date);
    return transactionDate.getMonth() === currentMonth && 
           transactionDate.getFullYear() === currentYear;
  });

  // Daily transaction data for the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toISOString().split('T')[0];
  }).reverse();

  const dailyTransactions = last7Days.map(date => {
    const dayTransactions = completedTransactions.filter(t => t.date === date);
    return {
      date,
      deposits: dayTransactions.filter(t => t.type === 'deposit').length,
      withdrawals: dayTransactions.filter(t => t.type === 'withdraw').length,
      total: dayTransactions.length
    };
  });

  const exportReport = (reportType: string) => {
    // In a real app, this would generate and download a proper report
    toast.success(`${reportType} report exported successfully!`);
  };

  const topCustomersByBalance = customers
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 10);

  const recentActivity = allTransactions
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1>Reports & Analytics</h1>
          <p className="text-muted-foreground">System performance and business insights</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportReport('User')} className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Users
          </Button>
          <Button variant="outline" onClick={() => exportReport('Transaction')} className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Transactions
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">System Overview</TabsTrigger>
          <TabsTrigger value="financial">Financial Reports</TabsTrigger>
          <TabsTrigger value="users">User Analytics</TabsTrigger>
          <TabsTrigger value="activity">Activity Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle>Total Users</CardTitle>
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-blue-600">{allUsers.length}</div>
                <p className="text-muted-foreground">+{allUsers.filter(u => {
                  const createdDate = new Date(u.createdAt);
                  return createdDate.getMonth() === currentMonth;
                }).length} this month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle>Total Transactions</CardTitle>
                <CreditCard className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-green-600">{allTransactions.length}</div>
                <p className="text-muted-foreground">+{thisMonthTransactions.length} this month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle>System Balance</CardTitle>
                <TrendingUp className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-purple-600">
                  ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-muted-foreground">Total customer balances</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle>Pending Actions</CardTitle>
                <BarChart3 className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-orange-600">{pendingTransactions.length}</div>
                <p className="text-muted-foreground">Require attention</p>
              </CardContent>
            </Card>
          </div>

          {/* Daily Activity Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Transaction Activity (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dailyTransactions.map((day) => (
                  <div key={day.date} className="flex items-center justify-between p-3 border border-border rounded-lg">
                    <div>
                      <p className="font-medium">{new Date(day.date).toLocaleDateString()}</p>
                      <p className="text-muted-foreground">
                        {day.deposits} deposits, {day.withdrawals} withdrawals
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-medium">{day.total}</div>
                      <p className="text-muted-foreground">total transactions</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-6">
          {/* Financial Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">Total Deposits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-green-600">
                  +${totalDeposits.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-muted-foreground">All completed deposits</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-red-600">Total Withdrawals</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-red-600">
                  -${totalWithdrawals.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-muted-foreground">All completed withdrawals</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-blue-600">Net Flow</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl ${totalDeposits - totalWithdrawals >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {totalDeposits - totalWithdrawals >= 0 ? '+' : ''}${(totalDeposits - totalWithdrawals).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-muted-foreground">Deposits - Withdrawals</p>
              </CardContent>
            </Card>
          </div>

          {/* Top Customers by Balance */}
          <Card>
            <CardHeader>
              <CardTitle>Top Customers by Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topCustomersByBalance.map((customer, index) => (
                  <div key={customer.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-full">
                        <span className="text-primary font-medium">#{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium">{customer.name}</p>
                        <p className="text-muted-foreground">{customer.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">${customer.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                      <Badge variant="secondary">Customer</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          {/* User Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">Customers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-green-600">{customers.length}</div>
                <p className="text-muted-foreground">
                  {((customers.length / allUsers.length) * 100).toFixed(1)}% of all users
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-blue-600">Tellers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-blue-600">{tellers.length}</div>
                <p className="text-muted-foreground">
                  {((tellers.length / allUsers.length) * 100).toFixed(1)}% of all users
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-red-600">Administrators</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-red-600">{admins.length}</div>
                <p className="text-muted-foreground">
                  {((admins.length / allUsers.length) * 100).toFixed(1)}% of all users
                </p>
              </CardContent>
            </Card>
          </div>

          {/* User Status */}
          <Card>
            <CardHeader>
              <CardTitle>User Status Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="mb-4">Active Users</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Active Customers:</span>
                      <span className="font-medium">{customers.filter(u => u.isActive).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Tellers:</span>
                      <span className="font-medium">{tellers.filter(u => u.isActive).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Admins:</span>
                      <span className="font-medium">{admins.filter(u => u.isActive).length}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="mb-4">Inactive Users</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Inactive Customers:</span>
                      <span className="font-medium text-red-600">{customers.filter(u => !u.isActive).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Inactive Tellers:</span>
                      <span className="font-medium text-red-600">{tellers.filter(u => !u.isActive).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Inactive Admins:</span>
                      <span className="font-medium text-red-600">{admins.filter(u => !u.isActive).length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent System Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((transaction) => {
                  const user = allUsers.find(u => u.id === transaction.userId);
                  const processedBy = transaction.processedBy ? 
                    allUsers.find(u => u.id === transaction.processedBy) : null;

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
                          <p className="font-medium">
                            {user?.name} - {transaction.type} of ${transaction.amount.toFixed(2)}
                          </p>
                          <p className="text-muted-foreground">
                            {transaction.description}
                            {processedBy && ` (Processed by ${processedBy.name})`}
                          </p>
                          <p className="text-muted-foreground">
                            {new Date(transaction.date).toLocaleDateString()} • {transaction.id}
                          </p>
                        </div>
                      </div>
                      <Badge variant={
                        transaction.status === 'completed' ? 'default' :
                        transaction.status === 'pending' ? 'secondary' : 'destructive'
                      }>
                        {transaction.status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}