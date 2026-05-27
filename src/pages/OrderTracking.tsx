import React, { useState, useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Search,
  Package,
  Truck,
  CheckCircle,
  Clock,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  ShoppingBag,
  X
} from 'lucide-react';
import { CONTRACT_DETAILS } from '@/contracts/contractABI';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/animations';
import { motion } from 'framer-motion';
import { ethers } from 'ethers';
import { OrderStatus, OrderStatusLabels, OrderStatusColors } from '@/types';
import { getProductById } from '@/data/products';

interface Order {
  orderId: number;
  buyer: string;
  productIds: string[];
  quantities: number[];
  totalAmount: string;
  timestamp: number;
  status: number;
  shippingAddress: string;
  contactEmail: string;
  transactionHash: string;
}

const OrderTracking: React.FC = () => {
  const { account, getContract, isConnected } = useWeb3();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchOrderId, setSearchOrderId] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  const handleConfirmDelivery = async (orderId: number) => {
    setConfirmingId(orderId);
    try {
      const contract = getContract();
      if (!contract) throw new Error("Contract not initialized");

      const tx = await contract.confirmDelivery(orderId);
      await tx.wait();
      
      setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, status: OrderStatus.Delivered } : o));
      if (searchedOrder && searchedOrder.orderId === orderId) {
        setSearchedOrder(prev => prev ? { ...prev, status: OrderStatus.Delivered } : null);
      }
    } catch (err: any) {
      console.error("Failed to confirm delivery", err);
      alert(`Confirmation failed: ${err.message || "Unknown error"}`);
    } finally {
      setConfirmingId(null);
    }
  };

  const fetchOrders = async () => {
    if (!account || !isConnected) return;

    setIsLoading(true);
    setError(null);

    try {
      const contract = getContract();
      if (!contract) {
        throw new Error('Contract not initialized');
      }

      // Get user's order IDs
      const userOrderIds = await contract.getUserOrders(account);

      // Fetch details for each order
      const orderPromises = userOrderIds.map(async (id: bigint) => {
        const order = await contract.getOrder(Number(id));
        
        // Fetch the real transaction hash from the event logs
        let realTxHash = order.transactionHash;
        try {
          const filter = contract.filters.OrderCreated(Number(id));
          const events = await contract.queryFilter(filter);
          if (events && events.length > 0) {
            realTxHash = events[0].transactionHash;
          }
        } catch (e) {
          console.warn('Failed to fetch real tx hash', e);
        }

        return {
          orderId: Number(order.orderId),
          buyer: order.buyer,
          productIds: order.productIds,
          quantities: order.quantities.map((q: bigint) => Number(q)),
          totalAmount: ethers.formatEther(order.totalAmount),
          timestamp: Number(order.timestamp) * 1000,
          status: Number(order.status),
          shippingAddress: order.shippingAddress,
          contactEmail: order.contactEmail,
          transactionHash: realTxHash,
        };
      });

      const fetchedOrders = await Promise.all(orderPromises);
      setOrders(fetchedOrders.reverse()); // Newest first

    } catch (err: any) {
      console.error('Error fetching orders:', err);
      // If using the placeholder dummy address, provide a friendlier message or bypass
      if (CONTRACT_DETAILS.address === "0x1234567890123456789012345678901234567890") {
        setError('Smart contract not yet deployed. Please deploy and update the address.');
      } else {
        setError('Failed to fetch orders. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const searchOrder = async () => {
    if (!searchOrderId || !isConnected) return;

    setIsLoading(true);
    setError(null);
    setSearchedOrder(null);

    try {
      const contract = getContract();
      if (!contract) {
        throw new Error('Contract not initialized');
      }

      const order = await contract.getOrder(Number(searchOrderId));

      // Check if order belongs to current user
      if (order.buyer.toLowerCase() !== account?.toLowerCase()) {
        setError('Order not found or does not belong to your account');
        return;
      }

      // Fetch the real transaction hash from the event logs
      let realTxHash = order.transactionHash;
      try {
        const filter = contract.filters.OrderCreated(Number(searchOrderId));
        const events = await contract.queryFilter(filter);
        if (events && events.length > 0) {
          realTxHash = events[0].transactionHash;
        }
      } catch (e) {
        console.warn('Failed to fetch real tx hash', e);
      }

      setSearchedOrder({
        orderId: Number(order.orderId),
        buyer: order.buyer,
        productIds: order.productIds,
        quantities: order.quantities.map((q: bigint) => Number(q)),
        totalAmount: ethers.formatEther(order.totalAmount),
        timestamp: Number(order.timestamp) * 1000,
        status: Number(order.status),
        shippingAddress: order.shippingAddress,
        contactEmail: order.contactEmail,
        transactionHash: realTxHash,
      });

    } catch (err: any) {
      console.error('Error searching order:', err);
      if (CONTRACT_DETAILS.address === "0x1234567890123456789012345678901234567890") {
        setError('Smart contract not yet deployed. Please deploy and update the address.');
      } else {
        setError('Order not found');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isConnected) {
      fetchOrders();
    }
  }, [account, isConnected]);

  const getStatusIcon = (status: number) => {
    switch (status) {
      case OrderStatus.Pending:
        return <Clock className="w-5 h-5" />;
      case OrderStatus.Paid:
        return <CheckCircle className="w-5 h-5" />;
      case OrderStatus.Processing:
        return <Package className="w-5 h-5" />;
      case OrderStatus.Shipped:
        return <Truck className="w-5 h-5" />;
      case OrderStatus.Delivered:
        return <CheckCircle className="w-5 h-5" />;
      case OrderStatus.Cancelled:
      case OrderStatus.Refunded:
        return <AlertCircle className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const getStatusStep = (status: number) => {
    const steps = [
      { status: OrderStatus.Pending, label: 'Pending' },
      { status: OrderStatus.Paid, label: 'Paid' },
      { status: OrderStatus.Processing, label: 'Processing' },
      { status: OrderStatus.Shipped, label: 'Shipped' },
      { status: OrderStatus.Delivered, label: 'Delivered' },
    ];

    const currentStep = steps.findIndex(s => s.status === status);
    return { steps, currentStep: currentStep >= 0 ? currentStep : 0 };
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderOrderCard = (order: Order) => {
    const { steps, currentStep } = getStatusStep(order.status);

    return (
      <Card className="glass-card-premium overflow-hidden hover-glow-effect mb-4">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <CardTitle className="font-display text-white text-xl">
                  Order #{order.orderId}
                </CardTitle>
                <Badge className={`${OrderStatusColors[order.status as OrderStatus]} text-white`}>
                  {getStatusIcon(order.status)}
                  <span className="ml-1">{OrderStatusLabels[order.status as OrderStatus]}</span>
                </Badge>
              </div>
              <p className="text-sm text-gray-400">
                Placed on {formatDate(order.timestamp)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-purple-400">
                {parseFloat(order.totalAmount).toFixed(4)} ETH
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Progress Bar */}
          {order.status !== OrderStatus.Cancelled && order.status !== OrderStatus.Refunded && (
            <div className="relative">
              <div className="flex justify-between mb-2">
                {steps.map((step, index) => (
                  <div
                    key={step.status}
                    className={`flex flex-col items-center ${index <= currentStep ? 'text-purple-400' : 'text-gray-600'
                      }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 ${index <= currentStep
                          ? 'bg-purple-500 text-white'
                          : 'bg-gray-700 text-gray-500'
                        }`}
                    >
                      {index + 1}
                    </div>
                    <span className="text-xs hidden sm:block">{step.label}</span>
                  </div>
                ))}
              </div>
              <div className="absolute top-4 left-0 right-0 h-1 bg-gray-700 -z-10">
                <motion.div
                  className="h-full bg-purple-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                />
              </div>
            </div>
          )}

          {/* Products */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-400">Items</h4>
            {order.productIds.map((productId, index) => {
              const product = getProductById(productId);
              return (
                <div key={index} className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                  {product ? (
                    <>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="text-white font-medium">{product.name}</p>
                        <p className="text-sm text-gray-400">
                          Qty: {order.quantities[index]}
                        </p>
                      </div>
                      <p className="text-purple-400">
                        {(product.price * order.quantities[index]).toFixed(4)} ETH
                      </p>
                    </>
                  ) : (
                    <p className="text-gray-400">Product ID: {productId}</p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Shipping Info */}
          <div className="grid sm:grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg">
            <div>
              <p className="text-sm text-gray-400">Shipping Address</p>
              <p className="text-white">{order.shippingAddress}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Contact Email</p>
              <p className="text-white">{order.contactEmail}</p>
            </div>
          </div>

          {/* Action & Transaction Link */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-4 mt-2">
            <a
              href={`https://sepolia.etherscan.io/tx/${order.transactionHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 text-sm"
            >
              View on Etherscan
              <ExternalLink className="w-4 h-4" />
            </a>
            
            {order.status === OrderStatus.Shipped && (
              <Button
                onClick={() => handleConfirmDelivery(order.orderId)}
                disabled={confirmingId === order.orderId}
                className="bg-green-600 hover:bg-green-700 text-white transition-colors"
              >
                {confirmingId === order.orderId ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Confirming...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Confirm Delivery
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (!isConnected) {
    return (
      <div className="bg-blockchain-alt pt-24 pb-12 text-sans min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center py-20">
              <div className="w-20 h-20 mx-auto mb-6 bg-white/5 rounded-full flex items-center justify-center">
                <ShoppingBag className="w-10 h-10 text-gray-500" />
              </div>
              <h2 className="font-display text-2xl font-bold text-white mb-2">
                Connect Your Wallet
              </h2>
              <p className="text-gray-400">
                Please connect your MetaMask wallet to view your orders
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-blockchain-alt pt-24 pb-12 text-sans min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-display text-3xl font-bold text-white mb-2">Order Tracking</h1>
              <p className="text-gray-400">
                Track your orders and view their status on the blockchain
              </p>
            </div>
            <Button
              variant="outline"
              onClick={fetchOrders}
              disabled={isLoading}
              className="border-white/20 text-gray-300 hover:bg-white/10"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </ScrollReveal>

        {/* Search */}
        <ScrollReveal delay={0.1}>
          <div className="flex gap-2 mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search by Order ID..."
                value={searchOrderId}
                onChange={(e) => setSearchOrderId(e.target.value)}
                className="pl-10 bg-white/5 border-white/10 text-white"
                type="number"
              />
            </div>
            <Button
              onClick={searchOrder}
              disabled={!searchOrderId || isLoading}
              className="bg-purple-600 hover:bg-purple-700"
            >
              Search
            </Button>
          </div>
        </ScrollReveal>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 flex justify-between items-center"
          >
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="p-1 hover:bg-red-500/20 rounded-md transition-colors"
              title="Clear error"
            >
              <X className="w-5 h-5" />
            </button>
          </motion.div>
        )}

        {/* Searched Order */}
        {searchedOrder && (
          <ScrollReveal>
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-white">Search Result</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchedOrder(null)}
                  className="text-gray-400"
                >
                  Clear
                </Button>
              </div>
              {renderOrderCard(searchedOrder)}
            </div>
          </ScrollReveal>
        )}

        {/* Orders List */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-white">
            Your Orders ({orders.length})
          </h2>

          {isLoading && orders.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-12 h-12 mx-auto mb-4 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
              <p className="text-gray-400">Loading orders...</p>
            </div>
          ) : orders.length > 0 ? (
            <StaggerContainer staggerDelay={0.15} className="space-y-6">
              {orders.map((order) => (
                <StaggerItem key={order.orderId}>
                  {renderOrderCard(order)}
                </StaggerItem>
              ))}
            </StaggerContainer>
          ) : (
            <ScrollReveal>
              <div className="text-center py-20">
                <div className="w-20 h-20 mx-auto mb-6 bg-white/5 rounded-full flex items-center justify-center">
                  <Package className="w-10 h-10 text-gray-500" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  No orders yet
                </h3>
                <p className="text-gray-400 mb-6">
                  Start shopping to see your orders here
                </p>
                <Button
                  onClick={() => window.location.href = '/products'}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Browse Products
                </Button>
              </div>
            </ScrollReveal>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;