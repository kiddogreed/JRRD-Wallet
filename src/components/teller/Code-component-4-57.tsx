import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Badge } from "../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { CheckCircle, XCircle, Clock, CreditCard, Plus, Minus } from "lucide-react";
import { toast } from "sonner@2.0.3";
import type { User, Transaction } from "../../App";

type TransactionProcessingProps = {
  currentUser: User;
  allUsers: User[];
  allTransactions: Transaction[];
  onUpdateUser: (userId: string, updates: Partial<User>) => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => Transaction;
};

export function TransactionProcessing({ 
  currentUser, 
  allUsers, 
  allTransactions, 
  onUpdateUser, 
  onAddTransaction 
}: TransactionProcessingProps) {
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [transactionType, setTransactionType] = useState<'deposit' | 'withdraw'>('deposit');

  const customers = allUsers.filter(u => u.role === 'customer');
  const pendingTransactions = allTransactions.filter(t => t.status === 'pending');
  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  const processTransaction = async (transactionId: string, action: 'approve' | 'reject') => {
    const transaction = allTransactions.find(t => t.id === transactionId);
    if (!transaction) return;

    const customer = allUsers.find(u => u.id === transaction.userId);
    if (!customer) return;

    if (action === 'approve') {
      // Update customer balance
      onUpdateUser(customer.id, { balance: transaction.balance });
      toast.success(`Transaction approved and processed`);
    } else {
      toast.success(`Transaction rejected`);
    }

    // Update transaction status (this would normally update the transaction record)
    // For this demo, we'll just show the toast
  };

  const createNewTransaction = async () => {
    if (!selectedCustomer || !amount || !description) {
      toast.error("Please fill in all fields");
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    const newBalance = transactionType === 'deposit' 
      ? selectedCustomer.balance + amountNum 
      : selectedCustomer.balance - amountNum;

    if (transactionType === 'withdraw' && newBalance < 0) {
      toast.error("Insufficient funds");
      return;
    }

    try {
      onAddTransaction({
        userId: selectedCustomer.id,
        type: transactionType,
        amount: amountNum,
        description,
        date: new Date().toISOString().split('T')[0],
        balance: newBalance,
        status: 'completed',
        processedBy: currentUser.id
      });

      // Update customer balance immediately
      onUpdateUser(selectedCustomer.id, { balance: newBalance });

      toast.success(`${transactionType} of $${amountNum.toFixed(2)} processed successfully`);
      
      // Reset form
      setAmount("");
      setDescription("");
      setSelectedCustomerId("");
    } catch (error: any) {
      toast.error(error.message || "Failed to process transaction");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Transaction Processing</h1>
        <p className="text-muted-foreground">Process customer deposits and withdrawals</p>
      </div>

      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList>
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Pending Requests ({pendingTransactions.length})
          </TabsTrigger>
          <TabsTrigger value="new" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Transaction
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>Pending Transaction Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingTransactions.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No pending transactions</p>
                ) : (
                  pendingTransactions.map((transaction) => {
                    const customer = allUsers.find(u => u.id === transaction.userId);
                    return (
                      <div key={transaction.id} className="p-4 border border-border rounded-lg">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={customer?.profilePicture} />
                              <AvatarFallback>
                                {customer?.name.split(' ').map(n => n[0]).join('') || 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{customer?.name || 'Unknown Customer'}</p>
                              <p className="text-muted-foreground">{customer?.email}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`text-lg font-medium ${
                              transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {transaction.type === 'deposit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                            </p>
                            <Badge variant="outline" className="text-orange-600 border-orange-600">
                              {transaction.type}
                            </Badge>
                          </div>
                        </div>

                        <div className="space-y-2 mb-4">
                          <p><span className="text-muted-foreground">Description:</span> {transaction.description}</p>
                          <p><span className="text-muted-foreground">Date:</span> {new Date(transaction.date).toLocaleDateString()}</p>
                          <p><span className="text-muted-foreground">Current Balance:</span> ${customer?.balance.toFixed(2)}</p>
                          <p><span className="text-muted-foreground">New Balance:</span> ${transaction.balance.toFixed(2)}</p>
                        </div>

                        <div className="flex gap-2">
                          <Button 
                            onClick={() => processTransaction(transaction.id, 'approve')}
                            className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="h-4 w-4" />
                            Approve
                          </Button>
                          <Button 
                            variant="destructive"
                            onClick={() => processTransaction(transaction.id, 'reject')}
                            className="flex items-center gap-2"
                          >
                            <XCircle className="h-4 w-4" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="new">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Create New Transaction
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="customer">Select Customer</Label>
                  <Select value={selectedCustomerId} onValueChange={setSelectedCustomerId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name} - {customer.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="type">Transaction Type</Label>
                  <Select value={transactionType} onValueChange={(value: 'deposit' | 'withdraw') => setTransactionType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="deposit">
                        <div className="flex items-center gap-2">
                          <Plus className="h-4 w-4 text-green-600" />
                          Deposit
                        </div>
                      </SelectItem>
                      <SelectItem value="withdraw">
                        <div className="flex items-center gap-2">
                          <Minus className="h-4 w-4 text-red-600" />
                          Withdrawal
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                  {selectedCustomer && transactionType === 'withdraw' && (
                    <p className="text-muted-foreground mt-1">
                      Available balance: ${selectedCustomer.balance.toFixed(2)}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    placeholder="e.g., Cash deposit, Check withdrawal"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <Button onClick={createNewTransaction} className="w-full">
                  Process Transaction
                </Button>
              </CardContent>
            </Card>

            {selectedCustomer && (
              <Card>
                <CardHeader>
                  <CardTitle>Customer Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={selectedCustomer.profilePicture} />
                        <AvatarFallback>
                          {selectedCustomer.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3>{selectedCustomer.name}</h3>
                        <p className="text-muted-foreground">{selectedCustomer.email}</p>
                      </div>
                    </div>

                    <div className="p-3 bg-primary/5 rounded-lg">
                      <p className="text-muted-foreground">Current Balance</p>
                      <p className="text-2xl text-primary">
                        ${selectedCustomer.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                    </div>

                    {amount && (
                      <div className="p-3 border border-border rounded-lg">
                        <p className="text-muted-foreground">After Transaction</p>
                        <p className={`text-xl font-medium ${
                          transactionType === 'deposit' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          ${(transactionType === 'deposit' 
                            ? selectedCustomer.balance + parseFloat(amount || '0')
                            : selectedCustomer.balance - parseFloat(amount || '0')
                          ).toFixed(2)}
                        </p>
                      </div>
                    )}

                    <div className="space-y-2">
                      <p><span className="text-muted-foreground">Phone:</span> {selectedCustomer.phone}</p>
                      <p><span className="text-muted-foreground">Member since:</span> {new Date(selectedCustomer.createdAt).toLocaleDateString()}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Status:</span>
                        <Badge variant={selectedCustomer.isActive ? "default" : "destructive"}>
                          {selectedCustomer.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}