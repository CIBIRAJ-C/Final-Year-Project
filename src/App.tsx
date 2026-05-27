import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Web3Provider, useWeb3 } from '@/contexts/Web3Context';
import { CartProvider } from '@/contexts/CartContext';
import Navigation from '@/components/Navigation';
import ConnectWallet from '@/pages/ConnectWallet';
import Dashboard from '@/pages/Dashboard';
import Home from '@/pages/Home';
import Products from '@/pages/Products';
import Cart from '@/pages/Cart';
import OrderTracking from '@/pages/OrderTracking';
import Profile from '@/pages/Profile';
import Admin from '@/pages/Admin';
import { Toaster } from '@/components/ui/sonner';

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isConnected } = useWeb3();
  const location = useLocation();

  if (!isConnected) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return <>{children}</>;
};

// Page Transition Wrapper
const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// App Routes Component
const AppRoutes: React.FC = () => {
  const { isConnected } = useWeb3();

  return (
    <Routes>
      {/* Landing Page - Connect Wallet */}
      <Route
        path="/"
        element={
          isConnected ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <ConnectWallet onConnect={() => {}} />
          )
        }
      />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <>
              <Navigation />
              <PageTransition>
                <Dashboard />
              </PageTransition>
            </>
          </ProtectedRoute>
        }
      />

      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <>
              <Navigation />
              <PageTransition>
                <Home />
              </PageTransition>
            </>
          </ProtectedRoute>
        }
      />

      <Route
        path="/products"
        element={
          <ProtectedRoute>
            <>
              <Navigation />
              <PageTransition>
                <Products />
              </PageTransition>
            </>
          </ProtectedRoute>
        }
      />

      <Route
        path="/cart"
        element={
          <ProtectedRoute>
            <>
              <Navigation />
              <PageTransition>
                <Cart />
              </PageTransition>
            </>
          </ProtectedRoute>
        }
      />

      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <>
              <Navigation />
              <PageTransition>
                <OrderTracking />
              </PageTransition>
            </>
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <>
              <Navigation />
              <PageTransition>
                <Profile />
              </PageTransition>
            </>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <>
              <Navigation />
              <PageTransition>
                <Admin />
              </PageTransition>
            </>
          </ProtectedRoute>
        }
      />

      {/* Fallback Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// Main App Component
function App() {
  return (
    <Web3Provider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-slate-900">
            <AppRoutes />
            <Toaster 
              position="bottom-right"
              toastOptions={{
                style: {
                  background: '#1e293b',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.1)',
                },
              }}
            />
          </div>
        </Router>
      </CartProvider>
    </Web3Provider>
  );
}

export default App;