
import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { Toaster } from './components/ui/toaster'

// Pages
import Dashboard from './pages/Dashboard'
import Auth from './pages/Auth'
import Index from './pages/Index'
import PutOrder from './pages/PutOrder'
import BuyCredits from './pages/BuyCredits'
import Listings from './pages/Listings'
import Tutorials from './pages/Tutorials'
import Orders from './pages/Orders'
import NotFound from './pages/NotFound'

// Components
import { PrivateRoute } from './components/PrivateRoute'

// Create a react-query client
const queryClient = new QueryClient()

// Remove default styles
import './App.css'

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/put-order"
              element={
                <PrivateRoute>
                  <PutOrder />
                </PrivateRoute>
              }
            />
            <Route
              path="/buy-credits"
              element={
                <PrivateRoute>
                  <BuyCredits />
                </PrivateRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <PrivateRoute>
                  <Orders />
                </PrivateRoute>
              }
            />
            <Route
              path="/listings"
              element={
                <PrivateRoute>
                  <Listings />
                </PrivateRoute>
              }
            />
            <Route
              path="/tutorials"
              element={
                <PrivateRoute>
                  <Tutorials />
                </PrivateRoute>
              }
            />
            
            {/* 404 Page */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
