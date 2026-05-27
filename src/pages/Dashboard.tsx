import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '@/contexts/Web3Context';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Wallet,
  ShoppingBag,
  Package,
  TrendingUp,
  ArrowRight,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/animations';
import { ethers } from 'ethers';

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

const Dashboard: React.FC = () => {
  const { account, balance, isConnected, getContract } = useWeb3();
  const navigate = useNavigate();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isConnected) {
      navigate('/');
      return;
    }

    fetchDashboardData();
  }, [isConnected, account]);

  const fetchDashboardData = async () => {
    if (!account) return;

    setIsLoading(true);
    try {
      const contract = getContract();
      if (!contract) return;

      // Get user's orders
      const userOrderIds = await contract.getUserOrders(account);
      
      const orderPromises = userOrderIds.map(async (id: bigint) => {
        const order = await contract.getOrder(Number(id));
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
          transactionHash: order.transactionHash,
        };
      });

      const fetchedOrders = await Promise.all(orderPromises);
      const reversedOrders = fetchedOrders.reverse();
      
      setOrders(reversedOrders);
      setRecentOrders(reversedOrders.slice(0, 3));
      
      // Calculate total spent
      const total = reversedOrders.reduce(
        (acc, order) => acc + parseFloat(order.totalAmount),
        0
      );
      setTotalSpent(total);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyAddress = () => {
    if (account) {
      navigator.clipboard.writeText(account);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case 0: return 'bg-yellow-500';
      case 1: return 'bg-blue-500';
      case 2: return 'bg-purple-500';
      case 3: return 'bg-indigo-500';
      case 4: return 'bg-green-500';
      case 5: return 'bg-red-500';
      case 6: return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: number) => {
    const labels = ['Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Refunded'];
    return labels[status] || 'Unknown';
  };

  const stats = [
    {
      title: 'Wallet Balance',
      value: `${parseFloat(balance).toFixed(4)} ETH`,
      subValue: `~$${(parseFloat(balance) * 3000).toFixed(2)}`,
      icon: Wallet,
      color: 'from-purple-500 to-purple-600',
    },
    {
      title: 'Total Orders',
      value: orders.length.toString(),
      subValue: 'All time',
      icon: Package,
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Total Spent',
      value: `${totalSpent.toFixed(4)} ETH`,
      subValue: `~$${(totalSpent * 3000).toFixed(2)}`,
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
    },
    {
      title: 'Active Orders',
      value: orders.filter(o => o.status < 4).length.toString(),
      subValue: 'In progress',
      icon: ShoppingBag,
      color: 'from-orange-500 to-orange-600',
    },
  ];

  if (isLoading) {
    return (
      <div className="bg-blockchain-main pt-24 pb-12 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-blockchain-main pt-24 pb-12 text-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <ScrollReveal>
          <div className="mb-8">
            <h1 className="font-display text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-purple-200 mb-2">
              Welcome back! 👋
            </h1>
            <p className="text-gray-300">
              Here's what's happening with your account
            </p>
          </div>
        </ScrollReveal>

        {/* Wallet Card */}
        <ScrollReveal delay={0.1}>
          <Card className="glass-card-premium border-purple-500/30 hover-glow-effect mb-8">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                    <Wallet className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="text-gray-400">Connected Wallet</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xl font-bold text-white font-mono">
                        {account ? formatAddress(account) : 'Not connected'}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={copyAddress}
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <a
                    href={`https://sepolia.etherscan.io/address/${account}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
                      View on Etherscan
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        {/* Stats Grid */}
        <StaggerContainer staggerDelay={0.1} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <StaggerItem key={index}>
              <Card className="glass-card-premium hover-glow-effect transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">{stat.title}</p>
                      <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                      <p className="text-sm text-gray-500">{stat.subValue}</p>
                    </div>
                    <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Recent Orders */}
        <ScrollReveal delay={0.3}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold text-white">Recent Orders</h2>
            <Button
              variant="outline"
              onClick={() => navigate('/orders')}
              className="border-white/20 text-gray-300 hover:bg-white/10"
            >
              View All
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </ScrollReveal>

        {recentOrders.length > 0 ? (
          <StaggerContainer staggerDelay={0.1} className="space-y-4">
            {recentOrders.map((order) => (
              <StaggerItem key={order.orderId}>
                <Card className="glass-card-premium hover-glow-effect transition-colors">
                  <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/5 rounded-lg flex items-center justify-center">
                          <Package className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-white">
                              Order #{order.orderId}
                            </p>
                            <Badge className={`${getStatusColor(order.status)} text-white text-xs`}>
                              {getStatusLabel(order.status)}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-400">
                            {new Date(order.timestamp).toLocaleDateString()} • {order.productIds.length} items
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-lg font-bold text-purple-400">
                          {parseFloat(order.totalAmount).toFixed(4)} ETH
                        </p>
                        <a
                          href={`https://sepolia.etherscan.io/tx/${order.transactionHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button variant="ghost" size="sm" className="text-gray-400">
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </a>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <ScrollReveal>
            <Card className="glass-card-premium">
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-white/5 rounded-full flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 text-gray-500" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  No orders yet
                </h3>
                <p className="text-gray-400 mb-4">
                  Start shopping to see your orders here
                </p>
                <Button
                  onClick={() => navigate('/products')}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Browse Products
                </Button>
              </CardContent>
            </Card>
          </ScrollReveal>
        )}

        {/* Quick Actions */}
        <ScrollReveal delay={0.4}>
          <h2 className="font-display text-2xl font-bold text-white mb-6 mt-12">Quick Actions</h2>
        </ScrollReveal>

        <StaggerContainer staggerDelay={0.1} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Browse Products', path: '/products', icon: ShoppingBag },
            { label: 'View Cart', path: '/cart', icon: Wallet },
            { label: 'Track Orders', path: '/orders', icon: Package },
            { label: 'Get Test ETH', path: 'https://sepoliafaucet.com/', icon: ExternalLink, external: true },
          ].map((action, index) => (
            <StaggerItem key={index}>
              {action.external ? (
                <a href={action.path} target="_blank" rel="noopener noreferrer">
                  <Button
                    variant="outline"
                    className="w-full h-20 glass-card-premium hover-glow-effect flex flex-col items-center gap-2 border-transparent"
                  >
                    <action.icon className="w-6 h-6" />
                    <span>{action.label}</span>
                  </Button>
                </a>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => navigate(action.path)}
                  className="w-full h-20 glass-card-premium hover-glow-effect flex flex-col items-center gap-2 border-transparent"
                >
                  <action.icon className="w-6 h-6" />
                  <span>{action.label}</span>
                </Button>
              )}
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </div>
  );
};

export default Dashboard;