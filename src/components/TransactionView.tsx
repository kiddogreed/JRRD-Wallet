import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ArrowUpRight, ArrowDownLeft, Plus, Minus } from "lucide-react";
import { toast } from "sonner@2.0.3";
import type { User, Transaction } from "../App";

type TransactionViewProps = {
  user: User;
  transactions: Transaction[];
  onAddTransaction: (type: 'deposit' | 'withdraw', amount: number, description: string) => Transaction;
};

export function TransactionView({ user, transactions, onAddTransaction }: TransactionViewProps) {
  const [depositAmount, setDepositAmount] = useState("");
  const [depositDescription, setDepositDescription] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawDescription, setWithdrawDescription] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDeposit = async () => {
    if (!depositAmount || !depositDescription) {
      toast.error("Please fill in all fields");
      return;
    }

    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setIsProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing
      onAddTransaction('deposit', amount, depositDescription);
      toast.success(`Successfully deposited $${amount.toFixed(2)}`);
      setDepositAmount("");
      setDepositDescription("");
    } catch (error: any) {
      toast.error(error.message || "Failed to process deposit");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || !withdrawDescription) {
      toast.error("Please fill in all fields");
      return;
    }

    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (amount > user.balance) {
      toast.error("Insufficient funds");
      return;
    }

    setIsProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing
      onAddTransaction('withdraw', amount, withdrawDescription);
      toast.success(`Successfully withdrew $${amount.toFixed(2)}`);
      setWithdrawAmount("");
      setWithdrawDescription("");
    } catch (error: any) {
      toast.error(error.message || "Failed to process withdrawal");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Transactions</h1>
        <p className="text-muted-foreground">Manage your deposits and withdrawals</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transaction Forms */}
        <div>
          <Tabs defaultValue="deposit" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="deposit" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Deposit
              </TabsTrigger>
              <TabsTrigger value="withdraw" className="flex items-center gap-2">
                <Minus className="h-4 w-4" />
                Withdraw
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="deposit">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <ArrowUpRight className="h-5 w-5" />
                    Make a Deposit
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="deposit-amount">Amount</Label>
                    <Input
                      id="deposit-amount"
                      type="number"
                      placeholder="0.00"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      disabled={isProcessing}
                    />
                  </div>
                  <div>
                    <Label htmlFor="deposit-description">Description</Label>
                    <Input
                      id="deposit-description"
                      placeholder="e.g., Salary, Transfer, etc."
                      value={depositDescription}
                      onChange={(e) => setDepositDescription(e.target.value)}
                      disabled={isProcessing}
                    />
                  </div>
                  <Button 
                    onClick={handleDeposit} 
                    className="w-full bg-green-600 hover:bg-green-700"
                    disabled={isProcessing}
                  >
                    {isProcessing ? "Processing..." : "Deposit Funds"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="withdraw">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <ArrowDownLeft className="h-5 w-5" />
                    Make a Withdrawal
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="withdraw-amount">Amount</Label>
                    <Input
                      id="withdraw-amount"
                      type="number"
                      placeholder="0.00"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      disabled={isProcessing}
                    />
                    <p className="text-muted-foreground mt-1">
                      Available balance: ${user.balance.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="withdraw-description">Description</Label>
                    <Input
                      id="withdraw-description"
                      placeholder="e.g., ATM withdrawal, Payment, etc."
                      value={withdrawDescription}
                      onChange={(e) => setWithdrawDescription(e.target.value)}
                      disabled={isProcessing}
                    />
                  </div>
                  <Button 
                    onClick={handleWithdraw} 
                    className="w-full bg-red-600 hover:bg-red-700"
                    disabled={isProcessing}
                  >
                    {isProcessing ? "Processing..." : "Withdraw Funds"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Account Balance */}
        <Card>
          <CardHeader>
            <CardTitle>Account Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl mb-2">
              ${user.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-muted-foreground">Available for withdrawal</p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {transactions.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No transactions yet</p>
            ) : (
              transactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${
                      transaction.type === 'deposit' 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {transaction.type === 'deposit' ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownLeft className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p>{transaction.description}</p>
                      <p className="text-muted-foreground">
                        {new Date(transaction.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium ${
                      transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'deposit' ? '+' : '-'}${transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-muted-foreground">
                      Balance: ${transaction.balance.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}