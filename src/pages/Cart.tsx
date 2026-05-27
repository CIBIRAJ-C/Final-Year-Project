import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { useWeb3 } from '@/contexts/Web3Context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowLeft,
  Wallet,
  Check,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { ScrollReveal } from '@/components/animations';
import { motion, AnimatePresence } from 'framer-motion';
import { ethers } from 'ethers';

const Cart: React.FC = () => {
  const { items, removeItem, updateQuantity, getTotalPrice, getTotalPriceUSD, clearCart } = useCart();
  const { signer, getContract, isConnected } = useWeb3();
  const navigate = useNavigate();

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showCheckoutDialog, setShowCheckoutDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [transactionHash, setTransactionHash] = useState('');
  const [orderId, setOrderId] = useState<number | null>(null);
  
  // Shipping form
  const [shippingAddress, setShippingAddress] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});

  const totalETH = getTotalPrice();
  const totalUSD = getTotalPriceUSD();

  const validateForm = () => {
    const errors: {[key: string]: string} = {};
    
    if (!shippingAddress.trim()) {
      errors.shippingAddress = 'Shipping address is required';
    }
    
    if (!contactEmail.trim()) {
      errors.contactEmail = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      errors.contactEmail = 'Invalid email format';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCheckout = async () => {
    if (!validateForm()) return;
    if (!signer || !isConnected) {
      alert('Please connect your wallet first');
      return;
    }

    setIsCheckingOut(true);

    try {
      const contract = getContract();
      if (!contract) {
        throw new Error('Contract not initialized');
      }

      // Prepare order data
      const productIds = items.map(item => item.id);
      const quantities = items.map(item => item.quantity);
      const totalAmountWei = ethers.parseEther(totalETH.toString());

      // Create order on blockchain
      const tx = await contract.createOrder(
        productIds,
        quantities,
        totalAmountWei,
        shippingAddress,
        contactEmail,
        { value: totalAmountWei }
      );

      setTransactionHash(tx.hash);

      // Wait for transaction confirmation
      const receipt = await tx.wait();
      
      // Get order ID from event logs
      const orderCreatedEvent = receipt.logs.find(
        (log: any) => log.eventName === 'OrderCreated'
      );
      
      if (orderCreatedEvent) {
        setOrderId(Number(orderCreatedEvent.args.orderId));
      }

      setShowCheckoutDialog(false);
      setShowSuccessDialog(true);
      clearCart();

    } catch (error: any) {
      console.error('Checkout error:', error);
      alert(`Checkout failed: ${error.message || 'Unknown error'}`);
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (items.length === 0 && !showSuccessDialog) {
    return (
      <div className="bg-blockchain-main pt-24 pb-12 text-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center py-20">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', duration: 0.5 }}
                className="w-24 h-24 mx-auto mb-6 bg-white/5 rounded-full flex items-center justify-center"
              >
                <ShoppingBag className="w-12 h-12 text-gray-500" />
              </motion.div>
              <h2 className="font-display text-2xl font-bold text-white mb-2">
                Your cart is empty
              </h2>
              <p className="text-gray-400 mb-6">
                Looks like you haven't added any items yet
              </p>
              <Button
                onClick={() => navigate('/products')}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Continue Shopping
              </Button>
            </div>
          </ScrollReveal>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-blockchain-main pt-24 pb-12 text-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex items-center justify-between mb-8">
            <h1 className="font-display text-3xl font-bold text-white">Shopping Cart</h1>
            <Button
              variant="outline"
              onClick={() => navigate('/products')}
              className="border-white/20 text-gray-300 hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Continue Shopping
            </Button>
          </div>
        </ScrollReveal>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence mode="popLayout">
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="glass-card-premium hover-glow-effect">
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-24 h-24 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-white">{item.name}</h3>
                              <p className="text-sm text-gray-400">{item.category}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(item.id)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          <div className="flex items-center justify-between mt-4">
                            {/* Quantity Controls */}
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                className="w-8 h-8 border-white/20"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              >
                                <Minus className="w-4 h-4" />
                              </Button>
                              <span className="w-8 text-center text-white">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="icon"
                                className="w-8 h-8 border-white/20"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                            
                            {/* Price */}
                            <div className="text-right">
                              <p className="text-lg font-bold text-purple-400">
                                {(item.price * item.quantity).toFixed(4)} ETH
                              </p>
                              <p className="text-sm text-gray-500">
                                ${(item.priceUSD * item.quantity).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <ScrollReveal delay={0.2}>
              <Card className="glass-card-premium sticky top-24 hover-glow-effect">
                <CardHeader>
                  <CardTitle className="font-display text-white">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-gray-400">
                    <span>Items ({items.reduce((acc, item) => acc + item.quantity, 0)})</span>
                    <span>{totalETH.toFixed(4)} ETH</span>
                  </div>
                  
                  <div className="flex justify-between text-gray-400">
                    <span>Gas Fee (estimated)</span>
                    <span>~0.001 ETH</span>
                  </div>
                  
                  <Separator className="bg-white/10" />
                  
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-white font-semibold">Total</span>
                      <span className="text-2xl font-bold text-purple-400">
                        {totalETH.toFixed(4)} ETH
                      </span>
                    </div>
                    <p className="text-right text-sm text-gray-500">
                      ~${totalUSD.toFixed(2)}
                    </p>
                  </div>

                  {!isConnected ? (
                    <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                      <p className="text-sm text-yellow-400 text-center">
                        Please connect your wallet to checkout
                      </p>
                    </div>
                  ) : (
                    <Button
                      className="w-full h-12 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold"
                      onClick={() => setShowCheckoutDialog(true)}
                    >
                      <Wallet className="w-5 h-5 mr-2" />
                      Proceed to Checkout
                    </Button>
                  )}

                  <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Sepolia Testnet
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </div>

        {/* Checkout Dialog */}
        <Dialog open={showCheckoutDialog} onOpenChange={setShowCheckoutDialog}>
          <DialogContent className="bg-slate-900 border-white/10 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle>Complete Your Order</DialogTitle>
              <DialogDescription className="text-gray-400">
                Enter your shipping details to proceed with payment
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              <div>
                <Label htmlFor="shipping">Shipping Address</Label>
                <Input
                  id="shipping"
                  placeholder="Enter your full address"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className={`bg-white/5 border-white/10 text-white mt-1 ${
                    formErrors.shippingAddress ? 'border-red-500' : ''
                  }`}
                />
                {formErrors.shippingAddress && (
                  <p className="text-red-400 text-sm mt-1">{formErrors.shippingAddress}</p>
                )}
              </div>

              <div>
                <Label htmlFor="email">Contact Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className={`bg-white/5 border-white/10 text-white mt-1 ${
                    formErrors.contactEmail ? 'border-red-500' : ''
                  }`}
                />
                {formErrors.contactEmail && (
                  <p className="text-red-400 text-sm mt-1">{formErrors.contactEmail}</p>
                )}
              </div>

              <div className="p-4 bg-white/5 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Total Amount</span>
                  <span className="text-xl font-bold text-purple-400">
                    {totalETH.toFixed(4)} ETH
                  </span>
                </div>
                <p className="text-sm text-gray-500 text-right">
                  ~${totalUSD.toFixed(2)}
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 border-white/20 text-gray-300"
                  onClick={() => setShowCheckoutDialog(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                  onClick={handleCheckout}
                  disabled={isCheckingOut}
                >
                  {isCheckingOut ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Wallet className="w-4 h-4 mr-2" />
                      Pay with ETH
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Success Dialog */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="bg-slate-900 border-white/10 text-white max-w-lg">
            <DialogHeader>
              <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                <Check className="w-8 h-8 text-green-500" />
              </div>
              <DialogTitle className="text-center text-2xl">Order Confirmed!</DialogTitle>
              <DialogDescription className="text-center text-gray-400">
                Your order has been successfully placed on the blockchain
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              {orderId && (
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Order ID</p>
                  <p className="text-lg font-mono text-white">#{orderId}</p>
                </div>
              )}

              <div className="p-4 bg-white/5 rounded-lg">
                <p className="text-sm text-gray-400">Transaction Hash</p>
                <a
                  href={`https://sepolia.etherscan.io/tx/${transactionHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-mono text-purple-400 hover:text-purple-300 flex items-center gap-1"
                >
                  {transactionHash.slice(0, 20)}...{transactionHash.slice(-8)}
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <div className="flex gap-3">
                <Button
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                  onClick={() => {
                    setShowSuccessDialog(false);
                    navigate('/orders');
                  }}
                >
                  View Orders
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-white/20 text-gray-300"
                  onClick={() => {
                    setShowSuccessDialog(false);
                    navigate('/products');
                  }}
                >
                  Continue Shopping
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Cart;