// ============================================
// Main App Component with Routing
// ============================================

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { ProductForm } from './pages/ProductForm';
import { Customers } from './pages/Customers';
import { CustomerForm } from './pages/CustomerForm';
import { CustomerDetail } from './pages/CustomerDetail';
import { Sales } from './pages/Sales';
import { SaleForm } from './pages/SaleForm';
import { Categories } from './pages/Categories';
import { useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PageTransition } from './components/PageTransition';
import { Expenses } from './pages/Expenses';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function InnerRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
        <Route path="/products" element={<PageTransition><Products /></PageTransition>} />
        <Route path="/products/new" element={<PageTransition><ProductForm /></PageTransition>} />
        <Route path="/products/:id/edit" element={<PageTransition><ProductForm /></PageTransition>} />
        <Route path="/customers" element={<PageTransition><Customers /></PageTransition>} />
        <Route path="/customers/new" element={<PageTransition><CustomerForm /></PageTransition>} />
        <Route path="/customers/:id" element={<PageTransition><CustomerDetail /></PageTransition>} />
        <Route path="/customers/:id/edit" element={<PageTransition><CustomerForm /></PageTransition>} />
        <Route path="/sales" element={<PageTransition><Sales /></PageTransition>} />
        <Route path="/sales/new" element={<PageTransition><SaleForm /></PageTransition>} />
        <Route path="/categories" element={<PageTransition><Categories /></PageTransition>} />
        <Route path="/expenses" element={<PageTransition><Expenses /></PageTransition>} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <InnerRoutes />
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
