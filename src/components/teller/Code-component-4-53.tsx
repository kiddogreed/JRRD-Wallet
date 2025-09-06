import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Search, Eye, CreditCard, DollarSign } from "lucide-react";
import type { User, Transaction } from "../../App";

type CustomerSearchProps = {
  allUsers: User[];
  allTransactions: Transaction[];
};

export function CustomerSearch({ allUsers, allTransactions }: CustomerSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);

  const filteredCustomers = allUsers.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.phone.includes(searchTerm) ||
    user.id.includes(searchTerm)
  );

  const customerTransactions = selectedCustomer 
    ? allTransactions.filter(t => t.userId === selectedCustomer.id).slice(0, 10)
    : [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Customer Search</h1>
        <p className="text-muted-foreground">Find and view customer account information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Search Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search Customers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by name, email, phone, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="space-y-2 max-h-96 overflow-auto">
              {searchTerm.length < 2 ? (
                <p className="text-muted-foreground text-center py-8">
                  Enter at least 2 characters to search
                </p>
              ) : filteredCustomers.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No customers found
                </p>
              ) : (
                filteredCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className={`p-3 border border-border rounded-lg cursor-pointer transition-colors ${
                      selectedCustomer?.id === customer.id 
                        ? 'bg-primary/10 border-primary' 
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedCustomer(customer)}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={customer.profilePicture} />
                        <AvatarFallback>
                          {customer.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{customer.name}</p>
                        <p className="text-muted-foreground truncate">{customer.email}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary">ID: {customer.id}</Badge>
                          <Badge variant={customer.isActive ? "default" : "destructive"}>
                            {customer.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Customer Details */}
        <Card>
          <CardHeader>
            <CardTitle>Customer Details</CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedCustomer ? (
              <p className="text-muted-foreground text-center py-8">
                Select a customer to view details
              </p>
            ) : (
              <div className="space-y-6">
                {/* Customer Info */}
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={selectedCustomer.profilePicture} />
                    <AvatarFallback className="text-xl">
                      {selectedCustomer.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3>{selectedCustomer.name}</h3>
                    <p className="text-muted-foreground">{selectedCustomer.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary">Customer</Badge>
                      <Badge variant={selectedCustomer.isActive ? "default" : "destructive"}>
                        {selectedCustomer.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Balance */}
                <div className="p-4 bg-primary/5 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                    <span className="font-medium">Account Balance</span>
                  </div>
                  <div className="text-2xl text-primary">
                    ${selectedCustomer.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="space-y-3">
                  <h4>Contact Information</h4>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <span className="text-muted-foreground">Phone:</span>
                      <p>{selectedCustomer.phone}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Address:</span>
                      <p>{selectedCustomer.address}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Account Created:</span>
                      <p>{new Date(selectedCustomer.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      {selectedCustomer && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Transaction History - {selectedCustomer.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {customerTransactions.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No transactions found</p>
              ) : (
                customerTransactions.map((transaction) => (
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
                        <p>{transaction.description}</p>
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
                      <div className="flex items-center gap-2">
                        <Badge variant={
                          transaction.status === 'completed' ? 'default' :
                          transaction.status === 'pending' ? 'secondary' : 'destructive'
                        }>
                          {transaction.status}
                        </Badge>
                        <p className="text-muted-foreground">
                          Balance: ${transaction.balance.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}