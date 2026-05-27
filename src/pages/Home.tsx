import React from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '@/contexts/Web3Context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight, 
  ShoppingBag, 
  TrendingUp, 
  Shield, 
  Zap,
  Star,
  ChevronRight
} from 'lucide-react';
import { 
  ScrollReveal, 
  StaggerContainer, 
  StaggerItem,
  FloatingElement 
} from '@/components/animations';
import { motion } from 'framer-motion';
import { products } from '@/data/products';
import { useCart } from '@/contexts/CartContext';

const Home: React.FC = () => {
  const { account, balance } = useWeb3();
  const { addItem } = useCart();

  const featuredProducts = products.slice(0, 4);
  const categories = ['Electronics', 'Fashion', 'Sports', 'Home'];

  const stats = [
    { label: 'Products', value: '100+', icon: ShoppingBag },
    { label: 'Orders', value: '1K+', icon: TrendingUp },
    { label: 'Secure', value: '100%', icon: Shield },
    { label: 'Fast', value: 'Instant', icon: Zap },
  ];

  const handleAddToCart = (product: typeof products[0]) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      priceUSD: product.priceUSD,
      image: product.image,
      description: product.description,
      category: product.category,
    });
  };

  return (
    <div className="bg-blockchain-main text-sans">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{ duration: 10, repeat: Infinity }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Hero Content */}
            <ScrollReveal direction="up">
              <div className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 rounded-full border border-purple-500/30"
                >
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-sm text-purple-300">Live on Sepolia Testnet</span>
                </motion.div>

                <h1 className="font-display text-5xl lg:text-7xl font-bold text-white leading-tight">
                  Shop with{' '}
                  <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                    Crypto
                  </span>
                </h1>

                <p className="text-xl text-gray-400 max-w-lg">
                  Discover premium products and pay seamlessly with Ethereum. 
                  Secure, fast, and decentralized shopping experience.
                </p>

                <div className="flex flex-wrap gap-4">
                  <Link to="/products">
                    <Button
                      size="lg"
                      className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-6 text-lg rounded-xl"
                    >
                      <ShoppingBag className="w-5 h-5 mr-2" />
                      Shop Now
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                  <Link to="/orders">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-white/20 text-white hover:bg-white/10 px-8 py-6 text-lg rounded-xl"
                    >
                      Track Orders
                    </Button>
                  </Link>
                </div>

                {/* Wallet Info */}
                {account && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10"
                  >
                    <p className="text-sm text-gray-400">Connected Wallet</p>
                    <p className="text-white font-mono">{account}</p>
                    <p className="text-lg font-bold text-purple-400 mt-1">
                      {parseFloat(balance).toFixed(4)} ETH
                    </p>
                  </motion.div>
                )}
              </div>
            </ScrollReveal>

            {/* Hero Image/Visual */}
            <ScrollReveal direction="up" delay={0.3}>
              <FloatingElement amplitude={8} duration={5}>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-3xl blur-2xl opacity-30" />
                  <div className="relative glass-card-premium rounded-3xl p-8 hover-glow-effect">
                    <motion.img
                      animate={{ 
                        scale: [1, 1.05, 1],
                        filter: ['brightness(1)', 'brightness(1.2)', 'brightness(1)']
                      }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      src="https://images.unsplash.com/photo-1621416894569-0f39ed31d247?w=600&auto=format&fit=crop&q=80"
                      alt="Blockchain Technology"
                      className="w-full h-80 object-cover rounded-2xl shadow-[0_0_30px_rgba(168,85,247,0.3)]"
                    />
                    <div className="mt-6 flex items-center justify-between">
                      <div>
                        <p className="text-gray-400">Web3 Integrated</p>
                        <p className="text-xl font-bold text-white">Secure Platform</p>
                      </div>
                      <div className="px-4 py-2 bg-purple-500/20 rounded-lg">
                        <p className="text-purple-400 font-bold">From 0.01 ETH</p>
                      </div>
                    </div>
                  </div>
                </div>
              </FloatingElement>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Marquee Section */}
      <div className="bg-purple-900/40 border-y border-purple-500/20 overflow-hidden py-4 flex">
        <div className="animate-marquee gap-8 items-center text-purple-200 font-bold tracking-widest text-sm lg:text-base">
          <span>BLOCKCHAIN-ENABLED E-COMMERCE PLATFORM WITH SECURE CRYPTOCURRENCY TRANSACTIONS</span>
          <span className="text-purple-500">✦</span>
          <span>BLOCKCHAIN-ENABLED E-COMMERCE PLATFORM WITH SECURE CRYPTOCURRENCY TRANSACTIONS</span>
          <span className="text-purple-500">✦</span>
          <span>BLOCKCHAIN-ENABLED E-COMMERCE PLATFORM WITH SECURE CRYPTOCURRENCY TRANSACTIONS</span>
          <span className="text-purple-500">✦</span>
          <span>BLOCKCHAIN-ENABLED E-COMMERCE PLATFORM WITH SECURE CRYPTOCURRENCY TRANSACTIONS</span>
          <span className="text-purple-500">✦</span>
        </div>
      </div>

      {/* Stats Section */}
      <section className="py-16 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerContainer staggerDelay={0.1} className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <StaggerItem key={index}>
                <Card className="glass-card-premium hover-glow-effect transition-colors">
                  <CardContent className="p-6 text-center">
                    <stat.icon className="w-8 h-8 text-purple-400 mx-auto mb-3" />
                    <p className="text-3xl font-bold text-white">{stat.value}</p>
                    <p className="text-gray-400">{stat.label}</p>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-white mb-4">
                Shop by Category
              </h2>
              <p className="text-gray-400">Browse our wide range of products</p>
            </div>
          </ScrollReveal>

          <StaggerContainer staggerDelay={0.1} className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <StaggerItem key={index}>
                <Link to={`/products?category=${category}`}>
                  <motion.div
                    whileHover={{ scale: 1.05, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    className="group relative overflow-hidden rounded-2xl aspect-square bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/10 hover:border-purple-500/50 transition-all"
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <h3 className="text-xl font-bold text-white group-hover:text-purple-300 transition-colors">
                        {category}
                      </h3>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <ChevronRight className="absolute bottom-4 right-4 w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </motion.div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="font-display text-3xl lg:text-4xl font-bold text-white mb-2">
                  Featured Products
                </h2>
                <p className="text-gray-400">Handpicked items just for you</p>
              </div>
              <Link to="/products">
                <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
                  View All
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </ScrollReveal>

          <StaggerContainer staggerDelay={0.15} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <StaggerItem key={product.id}>
                <Card className="glass-card-premium hover-glow-effect overflow-hidden group transition-all">
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-purple-500/80 text-white">
                        {product.category}
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-white mb-1 line-clamp-1">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-1 mb-2">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm text-gray-400">
                        {product.rating} ({product.reviews})
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-bold text-purple-400">
                          {product.price} ETH
                        </p>
                        <p className="text-sm text-gray-500">
                          ${product.priceUSD}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleAddToCart(product)}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        Add
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                How It Works
              </h2>
              <p className="text-gray-400">Simple steps to start shopping with crypto</p>
            </div>
          </ScrollReveal>

          <StaggerContainer staggerDelay={0.2} className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Connect Wallet',
                description: 'Link your MetaMask wallet to access the store',
                icon: '👛',
              },
              {
                step: '02',
                title: 'Browse & Add',
                description: 'Explore products and add favorites to your cart',
                icon: '🛍️',
              },
              {
                step: '03',
                title: 'Pay with ETH',
                description: 'Complete checkout with Ethereum in seconds',
                icon: '⚡',
              },
            ].map((item, index) => (
              <StaggerItem key={index}>
                <div className="relative text-center">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center text-4xl">
                    {item.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-sm font-bold text-gray-400">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-gray-400">{item.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 to-blue-600 p-12 lg:p-20">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
              <div className="relative z-10 text-center">
                <h2 className="font-display text-3xl lg:text-5xl font-bold text-white mb-6">
                  Ready to Start Shopping?
                </h2>
                <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
                  Join the future of e-commerce. Browse our collection and pay with Ethereum today.
                </p>
                <Link to="/products">
                  <Button
                    size="lg"
                    className="bg-white text-purple-600 hover:bg-gray-100 px-10 py-6 text-lg rounded-xl"
                  >
                    Explore Products
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};

export default Home;