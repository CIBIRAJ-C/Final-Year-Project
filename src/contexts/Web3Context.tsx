import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { ethers } from 'ethers';
import { SEPOLIA_CONFIG, CONTRACT_DETAILS } from '@/contracts/contractABI';

// Types
interface Web3ContextType {
  account: string | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
  chainId: number | null;
  isConnected: boolean;
  isConnecting: boolean;
  balance: string;
  error: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchToSepolia: () => Promise<void>;
  getContract: () => ethers.Contract | null;
}

interface Web3ProviderProps {
  children: ReactNode;
}

// Create context
const Web3Context = createContext<Web3ContextType | undefined>(undefined);

// Custom hook to use Web3 context
export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

// Web3 Provider Component
export const Web3Provider: React.FC<Web3ProviderProps> = ({ children }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [balance, setBalance] = useState('0');
  const [error, setError] = useState<string | null>(null);

  // Check if MetaMask is installed
  const checkMetaMask = (): boolean => {
    if (typeof window === 'undefined') return false;
    const { ethereum } = window as any;
    return ethereum && ethereum.isMetaMask;
  };

  // Get ETH balance
  const getBalance = useCallback(async (address: string, prov: ethers.BrowserProvider) => {
    try {
      const bal = await prov.getBalance(address);
      setBalance(ethers.formatEther(bal));
    } catch (err) {
      console.error('Error fetching balance:', err);
      setBalance('0');
    }
  }, []);

  // Connect wallet
  const connectWallet = async () => {
    if (!checkMetaMask()) {
      setError('MetaMask is not installed. Please install MetaMask to continue.');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const { ethereum } = window as any;
      
      // Request account access
      const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
      
      if (accounts.length === 0) {
        throw new Error('No accounts found. Please unlock MetaMask.');
      }

      const newProvider = new ethers.BrowserProvider(ethereum);
      const newSigner = await newProvider.getSigner();
      const network = await newProvider.getNetwork();
      const currentChainId = Number(network.chainId);

      setAccount(accounts[0]);
      setProvider(newProvider);
      setSigner(newSigner);
      setChainId(currentChainId);
      setIsConnected(true);

      // Get balance
      await getBalance(accounts[0], newProvider);

      // Check if on Sepolia
      if (currentChainId !== CONTRACT_DETAILS.chainId) {
        setError('Please switch to Sepolia Test Network');
        await switchToSepolia();
      }

      // Store connection in localStorage
      localStorage.setItem('walletConnected', 'true');

    } catch (err: any) {
      console.error('Error connecting wallet:', err);
      setError(err.message || 'Failed to connect wallet');
      setIsConnected(false);
    } finally {
      setIsConnecting(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setIsConnected(false);
    setBalance('0');
    setError(null);
    localStorage.removeItem('walletConnected');
  };

  // Switch to Sepolia network
  const switchToSepolia = async () => {
    if (!checkMetaMask()) return;

    try {
      const { ethereum } = window as any;
      
      try {
        // Try to switch to Sepolia
        await ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: SEPOLIA_CONFIG.chainId }],
        });
      } catch (switchError: any) {
        // If Sepolia is not added, add it
        if (switchError.code === 4902) {
          await ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [SEPOLIA_CONFIG],
          });
        } else {
          throw switchError;
        }
      }

      // Update chainId after switch
      const newProvider = new ethers.BrowserProvider(ethereum);
      const network = await newProvider.getNetwork();
      setChainId(Number(network.chainId));
      setError(null);

    } catch (err: any) {
      console.error('Error switching network:', err);
      setError('Failed to switch to Sepolia network');
    }
  };

  // Get contract instance
  const getContract = useCallback((): ethers.Contract | null => {
    if (!signer) return null;
    return new ethers.Contract(
      CONTRACT_DETAILS.address,
      CONTRACT_DETAILS.abi,
      signer
    );
  }, [signer]);

  // Auto-connect on mount
  useEffect(() => {
    const autoConnect = async () => {
      const wasConnected = localStorage.getItem('walletConnected');
      if (wasConnected === 'true' && checkMetaMask()) {
        await connectWallet();
      }
    };

    autoConnect();
  }, []);

  // Listen for account changes
  useEffect(() => {
    if (!checkMetaMask()) return;

    const { ethereum } = window as any;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        // User disconnected
        disconnectWallet();
      } else if (accounts[0] !== account) {
        setAccount(accounts[0]);
        if (provider) {
          getBalance(accounts[0], provider);
        }
      }
    };

    const handleChainChanged = (newChainId: string) => {
      setChainId(parseInt(newChainId, 16));
      window.location.reload();
    };

    const handleDisconnect = () => {
      disconnectWallet();
    };

    ethereum.on('accountsChanged', handleAccountsChanged);
    ethereum.on('chainChanged', handleChainChanged);
    ethereum.on('disconnect', handleDisconnect);

    return () => {
      ethereum.removeListener('accountsChanged', handleAccountsChanged);
      ethereum.removeListener('chainChanged', handleChainChanged);
      ethereum.removeListener('disconnect', handleDisconnect);
    };
  }, [account, provider, getBalance]);

  // Update balance periodically
  useEffect(() => {
    if (!account || !provider) return;

    const interval = setInterval(() => {
      getBalance(account, provider);
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, [account, provider, getBalance]);

  const value: Web3ContextType = {
    account,
    provider,
    signer,
    chainId,
    isConnected,
    isConnecting,
    balance,
    error,
    connectWallet,
    disconnectWallet,
    switchToSepolia,
    getContract,
  };

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  );
};

export default Web3Context;