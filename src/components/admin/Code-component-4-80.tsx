import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Search, CreditCard, CheckCircle, XCircle, Clock } from "lucide-react";
import { toast } from "sonner@2.0.3";
import type { User, Transaction } from "../../App";

type TransactionManagementProps = {
  allTransactions: Transaction[];
  allUsers: User[];
  onUpdateUser: (userId: string, updates: Partial<User>) => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => Transaction;
};

export function TransactionManagement({ 
  allTransactions, 
  allUsers, 
  onUpdateUser, 
  onAddTransaction 
}: TransactionManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed' | 'rejected'>('all');
  const [filterType, setFilterType] = useState<'all' | 'deposit' | 'withdraw' | 'transfer'>('all');

  const filteredTransactions = allTransactions.filter(transaction => {
    const user = allUsers.find(u => u.id === transaction.userId);
    const matchesSearch = user?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.id.includes(searchTerm);
    
    const matchesStatus = filterStatus === 'all' || transaction.status === filterStatus;
    const matchesType = filterType === 'all' || transaction.type === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const processTransaction = (transactionId: string, action: 'approve' | 'reject') => {
    // In a real app, this would update the transaction status in the database
    // For this demo, we'll simulate the action
    const transaction = allTransactions.find(t => t.id === transactionId);
    if (!transaction) return;

    const user = allUsers.find(u => u.id === transaction.userId);
    if (!user) return;

    if (action === 'approve') {
      onUpdateUser(user.id, { balance: transaction.balance });
      toast.success(`Transaction approved for ${user.name}`);
    } else {
      toast.success(`Transaction rejected for ${user.name}`);
    }
  };

  const pendingTransactions = allTransactions.filter(t => t.status === 'pending');
  const completedTransactions = allTransactions.filter(t => t.status === 'completed');
  const rejectedTransactions = allTransactions.filter(t => t.status === 'rejected');

  const totalTransactionValue = allTransactions
    .filter(t => t.status === 'completed')
    .reduce((sum, t) => sum + (t.type === 'deposit' ? t.amount : -t.amount), 0);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Transaction Management</h1>
        <p className="text-muted-foreground">Monitor and manage all system transactions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-blue-600" />
              <span className="text-blue-600 font-medium">Total</span>
            </div>
            <div className="text-2xl">{allTransactions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-600" />
              <span className="text-orange-600 font-medium">Pending</span>
            </div>
            <div className="text-2xl">{pendingTransactions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-green-600 font-medium">Completed</span>
            </div>
            <div className="text-2xl">{completedTransactions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-600" />
              <span className="text-red-600 font-medium">Rejected</span>
            </div>
            <div className="text-2xl">{rejectedTransactions.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Net Transaction Value */}
      <Card>
        <CardHeader>
          <CardTitle>Net Transaction Value</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-medium">
            ${totalTransactionValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-muted-foreground">Total completed transaction value</p>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Search & Filter Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search by user, description, or transaction ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={(value: 'all' | 'pending' | 'completed' | 'rejected') => setFilterStatus(value)}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterType} onValueChange={(value: 'all' | 'deposit' | 'withdraw' | 'transfer') => setFilterType(value)}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="deposit">Deposit</SelectItem>
                <SelectItem value="withdraw">Withdraw</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transaction List */}
      <Card>
        <CardHeader>
          <CardTitle>Transactions ({filteredTransactions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredTransactions.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No transactions found</p>
            ) : (
              filteredTransactions.map((transaction) => {
                const user = allUsers.find(u => u.id === transaction.userId);
                const processedByUser = transaction.processedBy ? 
                  allUsers.find(u => u.id === transaction.processedBy) : null;

                return (
                  <div key={transaction.id} className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user?.profilePicture} />
                          <AvatarFallback>
                            {user?.name.split(' ').map(n => n[0]).join('') || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3>{user?.name || 'Unknown User'}</h3>
                            <Badge variant="outline">ID: {transaction.id}</Badge>
                          </div>
                          <p className="text-muted-foreground">{user?.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-lg font-medium ${
                          transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'deposit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="capitalize">
                            {transaction.type}
                          </Badge>
                          <Badge variant={
                            transaction.status === 'completed' ? 'default' :
                            transaction.status === 'pending' ? 'secondary' : 'destructive'
                          }>
                            {transaction.status}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p><span className="text-muted-foreground">Description:</span> {transaction.description}</p>
                      <p><span className="text-muted-foreground">Date:</span> {new Date(transaction.date).toLocaleDateString()}</p>
                      <p><span className="text-muted-foreground">Balance After:</span> ${transaction.balance.toFixed(2)}</p>
                      {processedByUser && (
                        <p><span className="text-muted-foreground">Processed By:</span> {processedByUser.name}</p>
                      )}
                    </div>

                    {transaction.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => processTransaction(transaction.id, 'approve')}
                          className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                          size="sm"
                        >
                          <CheckCircle className="h-4 w-4" />
                          Approve
                        </Button>
                        <Button 
                          variant="destructive"
                          onClick={() => processTransaction(transaction.id, 'reject')}
                          className="flex items-center gap-2"
                          size="sm"
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}