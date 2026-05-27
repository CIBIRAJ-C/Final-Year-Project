import React from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, Shield, Zap, Globe, ChevronRight, Sparkles } from 'lucide-react';
import { FloatingElement, ScrollReveal, StaggerContainer, StaggerItem } from '@/components/animations';
import { motion } from 'framer-motion';

interface ConnectWalletProps {
  onConnect: () => void;
}

const ConnectWallet: React.FC<ConnectWalletProps> = ({ onConnect }) => {
  const { connectWallet, isConnecting, error } = useWeb3();

  const handleConnect = async () => {
    await connectWallet();
    onConnect();
  };

  const features = [
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Secure Payments',
      description: 'All transactions secured by Ethereum blockchain',
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'Instant Checkout',
      description: 'Pay with ETH in seconds, no middlemen',
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: 'Global Access',
      description: 'Shop from anywhere in the world',
    },
  ];

  return (
    <div className="bg-blockchain-main flex items-center justify-center p-4 relative overflow-hidden text-sans">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-500/10 rounded-full blur-3xl"
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 60,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      </div>

      {/* Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }}
      />

      <div className="relative z-10 max-w-6xl w-full grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Content */}
        <ScrollReveal direction="left" className="text-white">
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20"
            >
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-medium">Web3 E-Commerce Revolution</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-5xl lg:text-6xl font-bold leading-tight"
            >
              Shop with{' '}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                Ethereum
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-gray-300 max-w-md"
            >
              Experience the future of online shopping. Connect your MetaMask wallet 
              and start buying products with ETH on the Sepolia testnet.
            </motion.p>

            {/* Features */}
            <StaggerContainer staggerDelay={0.15} className="space-y-4 pt-4">
              {features.map((feature, index) => (
                <StaggerItem key={index} direction="left">
                  <div className="flex items-center gap-4 p-4 glass-card-premium hover-glow-effect rounded-xl cursor-default">
                    <div className="p-3 bg-purple-500/20 rounded-lg text-purple-400">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{feature.title}</h3>
                      <p className="text-sm text-gray-400">{feature.description}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </ScrollReveal>

        {/* Right Side - Connect Card */}
        <ScrollReveal direction="right" delay={0.3}>
          <FloatingElement amplitude={5} duration={4}>
            <Card className="glass-card-premium shadow-2xl">
              <CardHeader className="text-center">
                <div className="mx-auto w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                  <Wallet className="w-10 h-10 text-white" />
                </div>
                <CardTitle className="text-2xl text-white">Connect Wallet</CardTitle>
                <CardDescription className="text-gray-300">
                  Connect your MetaMask wallet to start shopping
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 text-sm text-center"
                  >
                    {error}
                  </motion.div>
                )}

                <Button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className="w-full h-14 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold text-lg rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25"
                >
                  {isConnecting ? (
                    <motion.div
                      className="flex items-center gap-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Connecting...
                    </motion.div>
                  ) : (
                    <motion.div
                      className="flex items-center gap-2"
                      whileHover={{ x: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Wallet className="w-5 h-5" />
                      Connect MetaMask
                      <ChevronRight className="w-5 h-5" />
                    </motion.div>
                  )}
                </Button>

                <div className="text-center space-y-2">
                  <p className="text-sm text-gray-400">
                    Don't have MetaMask?
                  </p>
                  <a
                    href="https://metamask.io/download/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-purple-400 hover:text-purple-300 underline underline-offset-4"
                  >
                    Download MetaMask
                  </a>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Sepolia Testnet
                  </div>
                </div>
              </CardContent>
            </Card>
          </FloatingElement>
        </ScrollReveal>
      </div>
    </div>
  );
};

export default ConnectWallet;