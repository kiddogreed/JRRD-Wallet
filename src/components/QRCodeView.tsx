import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { QrCode, Copy, Download, Share } from "lucide-react";
import { toast } from "sonner@2.0.3";
import type { User } from "../App";

type QRCodeViewProps = {
  user: User;
};

export function QRCodeView({ user }: QRCodeViewProps) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [qrData, setQrData] = useState<string | null>(null);

  const generateQRCode = () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    const paymentData = {
      recipient: user.name,
      recipientId: user.id,
      amount: parseFloat(amount),
      description: description || "Payment request",
      timestamp: new Date().toISOString()
    };

    const qrDataString = JSON.stringify(paymentData);
    
    // In a real application, you would use a QR code library like 'qrcode'
    // For this demo, we'll create a simple data URL representation
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 200;
    canvas.height = 200;
    
    if (ctx) {
      // Simple QR code pattern simulation
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 200, 200);
      ctx.fillStyle = '#ffffff';
      
      // Create a simple pattern that represents QR code
      for (let i = 0; i < 20; i++) {
        for (let j = 0; j < 20; j++) {
          if ((i + j) % 3 === 0) {
            ctx.fillRect(i * 10, j * 10, 10, 10);
          }
        }
      }
      
      // Add corner squares (typical QR code markers)
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 70, 70);
      ctx.fillRect(130, 0, 70, 70);
      ctx.fillRect(0, 130, 70, 70);
      
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(10, 10, 50, 50);
      ctx.fillRect(140, 10, 50, 50);
      ctx.fillRect(10, 140, 50, 50);
      
      ctx.fillStyle = '#000000';
      ctx.fillRect(20, 20, 30, 30);
      ctx.fillRect(150, 20, 30, 30);
      ctx.fillRect(20, 150, 30, 30);
    }
    
    setQrData(canvas.toDataURL());
    toast.success("QR code generated successfully!");
  };

  const copyPaymentLink = () => {
    const paymentLink = `https://securebank.app/pay?to=${user.id}&amount=${amount}&desc=${encodeURIComponent(description)}`;
    navigator.clipboard.writeText(paymentLink).then(() => {
      toast.success("Payment link copied to clipboard!");
    });
  };

  const downloadQRCode = () => {
    if (!qrData) return;
    
    const link = document.createElement('a');
    link.download = `payment-qr-${user.name.replace(/\s+/g, '-').toLowerCase()}.png`;
    link.href = qrData;
    link.click();
    toast.success("QR code downloaded!");
  };

  const shareQRCode = async () => {
    if (!qrData) return;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Payment Request',
          text: `Payment request for $${amount} from ${user.name}`,
          url: `https://securebank.app/pay?to=${user.id}&amount=${amount}`
        });
      } catch (error) {
        toast.error("Failed to share");
      }
    } else {
      copyPaymentLink();
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1>QR Payment</h1>
        <p className="text-muted-foreground">Generate QR codes for easy payments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Code Generator */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              Generate Payment QR Code
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="qr-amount">Amount ($)</Label>
              <Input
                id="qr-amount"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="qr-description">Description (Optional)</Label>
              <Input
                id="qr-description"
                placeholder="Payment for services, etc."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <Button onClick={generateQRCode} className="w-full">
              Generate QR Code
            </Button>

            {qrData && (
              <div className="flex gap-2">
                <Button variant="outline" onClick={copyPaymentLink} className="flex-1">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Link
                </Button>
                <Button variant="outline" onClick={downloadQRCode} className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button variant="outline" onClick={shareQRCode} className="flex-1">
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* QR Code Display */}
        <Card>
          <CardHeader>
            <CardTitle>Payment QR Code</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            {qrData ? (
              <>
                <div className="p-4 bg-white rounded-lg border-2 border-dashed border-border">
                  <img src={qrData} alt="Payment QR Code" className="w-48 h-48" />
                </div>
                <div className="text-center space-y-2">
                  <p>Scan to pay <strong>{user.name}</strong></p>
                  {amount && (
                    <Badge variant="outline" className="text-lg px-3 py-1">
                      ${parseFloat(amount).toFixed(2)}
                    </Badge>
                  )}
                  {description && (
                    <p className="text-muted-foreground">{description}</p>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <QrCode className="h-16 w-16 mb-4" />
                <p>Generate a QR code to get started</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Payment Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>How to Use QR Payments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <span className="text-primary">1</span>
              </div>
              <h3>Generate</h3>
              <p className="text-muted-foreground">Enter the amount and description for your payment request</p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <span className="text-primary">2</span>
              </div>
              <h3>Share</h3>
              <p className="text-muted-foreground">Share the QR code or payment link with the payer</p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <span className="text-primary">3</span>
              </div>
              <h3>Receive</h3>
              <p className="text-muted-foreground">The payer scans the code and sends the payment instantly</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Info for QR */}
      <Card>
        <CardHeader>
          <CardTitle>Your Payment Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Account Holder</Label>
              <p className="mt-1">{user.name}</p>
            </div>
            <div>
              <Label>Account ID</Label>
              <p className="mt-1 font-mono">{user.id}</p>
            </div>
            <div>
              <Label>Contact Email</Label>
              <p className="mt-1">{user.email}</p>
            </div>
            <div>
              <Label>Phone Number</Label>
              <p className="mt-1">{user.phone}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}