import React, { useState, useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollReveal } from '@/components/animations';
import { 
  ShieldCheck, 
  RefreshCw, 
  ExternalLink,
  Package,
  Clock,
  CheckCircle,
  Truck,
  AlertCircle
} from 'lucide-react';
import { ethers } from 'ethers';
import { OrderStatus, OrderStatusLabels, OrderStatusColors } from '@/types';

interface Order {
  orderId: number;
  buyer: string;
  totalAmount: string;
  timestamp: number;
  status: number;
  shippingAddress: string;
  contactEmail: string;
  transactionHash: string;
}

const Admin: React.FC = () => {
  const { account, getContract, isConnected } = useWeb3();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOwner, setIsOwner] = useState<boolean | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginName, setLoginName] = useState('');
  const [loginId, setLoginId] = useState('');
  const [loginError, setLoginError] = useState('');

  const checkOwnerAndFetch = async () => {
    if (!account || !isConnected) return;
    setIsLoading(true);

    try {
      const contract = getContract();
      if (!contract) throw new Error('Contract not initialized');

      const contractOwner = await contract.owner();
      
      if (contractOwner.toLowerCase() !== account.toLowerCase()) {
        setIsOwner(false);
        setIsLoading(false);
        return;
      }
      
      setIsOwner(true);

      const totalOrdersBigInt = await contract.getTotalOrders();
      const totalOrders = Number(totalOrdersBigInt);
      
      const fetchedOrders = [];
      for (let i = 1; i <= totalOrders; i++) {
        const order = await contract.getOrder(i);
        
        let realTxHash = order.transactionHash;
        try {
          const filter = contract.filters.OrderCreated(i);
          const events = await contract.queryFilter(filter);
          if (events && events.length > 0) {
            realTxHash = events[0].transactionHash;
          }
        } catch (e) {
          console.warn('Failed to fetch real tx hash for order', i);
        }

        fetchedOrders.push({
          orderId: Number(order.orderId),
          buyer: order.buyer,
          totalAmount: ethers.formatEther(order.totalAmount),
          timestamp: Number(order.timestamp) * 1000,
          status: Number(order.status),
          shippingAddress: order.shippingAddress,
          contactEmail: order.contactEmail,
          transactionHash: realTxHash,
        });
      }

      setOrders(fetchedOrders.reverse()); 
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isConnected && isAuthenticated) {
      checkOwnerAndFetch();
    }
  }, [account, isConnected, isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginName.trim() === 'Cibiraj' && loginId.trim() === '2004') {
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Invalid Name or Seller ID.');
    }
  };

  const handleUpdateStatus = async (orderId: number, newStatusStr: string) => {
    const newStatus = parseInt(newStatusStr, 10);
    if (isNaN(newStatus)) return;
    
    setUpdatingId(orderId);
    try {
      const contract = getContract();
      if (!contract) throw new Error("Contract not initialized");

      const tx = await contract.updateOrderStatus(orderId, newStatus);
      await tx.wait();
      
      // Update local state
      setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, status: newStatus } : o));
    } catch (err: any) {
      console.error("Failed to update status", err);
      alert(`Update failed: ${err.message || "Unknown error"}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const getStatusIcon = (status: number) => {
    switch (status) {
      case OrderStatus.Pending: return <Clock className="w-4 h-4" />;
      case OrderStatus.Paid: return <CheckCircle className="w-4 h-4" />;
      case OrderStatus.Processing: return <Package className="w-4 h-4" />;
      case OrderStatus.Shipped: return <Truck className="w-4 h-4" />;
      case OrderStatus.Delivered: return <CheckCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  if (!isConnected) {
    return (
      <div className="bg-blockchain-alt text-sans pt-24 pb-12 flex items-center justify-center min-h-screen">
        <h2 className="font-display text-2xl text-white font-bold">Please Connect Your Wallet</h2>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="bg-blockchain-alt text-sans pt-24 pb-12 flex items-center justify-center min-h-screen">
        <Card className="glass-card-premium w-full max-w-md">
          <div className="p-6">
            <div className="flex flex-col items-center mb-6">
              <ShieldCheck className="w-12 h-12 text-purple-500 mb-2" />
              <h2 className="font-display text-2xl font-bold text-white">Seller Authentication</h2>
              <p className="text-gray-400 text-sm mt-1">Please enter your credentials</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="loginName" className="text-gray-300">Name</Label>
                <Input
                  id="loginName"
                  placeholder="Enter Name"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="loginId" className="text-gray-300">Seller ID</Label>
                <Input
                  id="loginId"
                  type="password"
                  placeholder="Enter Seller ID"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>
              
              {loginError && (
                <div className="text-red-400 text-sm flex items-center gap-1 mt-2">
                  <AlertCircle className="w-4 h-4" />
                  {loginError}
                </div>
              )}
              
              <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 mt-4">
                Access Dashboard
              </Button>
            </form>
          </div>
        </Card>
      </div>
    );
  }

  if (isOwner === false) {
    return (
      <div className="bg-blockchain-alt text-sans pt-24 pb-12 flex items-center justify-center min-h-screen">
        <Card className="glass-card-premium text-center p-8 max-w-lg">
          <ShieldCheck className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="font-display text-2xl text-white font-bold mb-2">Access Denied</h2>
          <p className="text-red-300">
            You are not the owner of this smart contract. This dashboard is for the Seller/Administrator only.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="bg-blockchain-alt text-sans pt-24 pb-12 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-display text-3xl font-bold text-white mb-2 flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-purple-400" />
                Seller Dashboard
              </h1>
              <p className="text-gray-400">
                Manage all customer orders and fulfillment statuses
              </p>
            </div>
            <Button
              variant="outline"
              onClick={checkOwnerAndFetch}
              disabled={isLoading}
              className="border-white/20 text-gray-300 hover:bg-white/10"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </ScrollReveal>

        {isLoading && orders.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 mx-auto mb-4 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
            <p className="text-gray-400">Loading fulfillment data...</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl glass-card-premium">
            <table className="w-full text-left text-sm text-gray-400">
              <thead className="bg-white/5 text-gray-300">
                <tr>
                  <th className="px-6 py-4 font-medium">Order ID</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Buyer</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Status & Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.map((order) => (
                  <tr key={order.orderId} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">#{order.orderId}</td>
                    <td className="px-6 py-4">{formatDate(order.timestamp)}</td>
                    <td className="px-6 py-4">
                      <div className="max-w-[150px] truncate" title={order.buyer}>
                        {order.buyer}
                      </div>
                      <div className="text-xs mt-1 text-gray-500 truncate" title={order.contactEmail}>
                        {order.contactEmail}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-purple-400">
                      {parseFloat(order.totalAmount).toFixed(4)} ETH
                      <a 
                        href={`https://sepolia.etherscan.io/tx/${order.transactionHash}`}
                        target="_blank" rel="noreferrer"
                        className="block mt-1 text-xs text-blue-400 hover:underline flex items-center gap-1"
                      >
                        Tx <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Badge className={`${OrderStatusColors[order.status as OrderStatus]} text-white shrink-0`}>
                          {getStatusIcon(order.status)}
                          <span className="ml-1">{OrderStatusLabels[order.status as OrderStatus]}</span>
                        </Badge>
                        {/* Status Update Dropdown */}
                        <Select 
                          disabled={updatingId === order.orderId} 
                          onValueChange={(val) => handleUpdateStatus(order.orderId, val)}
                        >
                          <SelectTrigger className="w-[140px] h-8 text-xs bg-slate-900 border-white/10">
                            <SelectValue placeholder={updatingId === order.orderId ? "Updating..." : "Update Status"} />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-white/10 text-white">
                            {Object.entries(OrderStatus)
                              .filter(([key, _]) => isNaN(Number(key))) // Get string keys
                              .map(([key, val]) => (
                                <SelectItem key={val} value={val.toString()} disabled={Number(val) <= order.status && Number(val) !== OrderStatus.Cancelled}>
                                  Mark as {key}
                                </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && !isLoading && (
              <div className="p-8 text-center text-gray-500">No orders placed yet.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
