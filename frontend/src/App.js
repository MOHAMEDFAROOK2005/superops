/**
 * Main App Component
 * Routes between User Form and Admin Dashboard
 */

import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import UserForm from './components/UserForm';
import AdminDashboard from './components/AdminDashboard';

function Navigation() {
  const location = useLocation();
  
  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold">🎫 Ticket Auto-Responder</h1>
            <span className="ml-3 text-sm bg-blue-500 px-2 py-1 rounded">AI-Powered</span>
          </div>
          <div className="flex space-x-4">
            <Link
              to="/"
              className={`px-4 py-2 rounded-md transition-colors ${
                location.pathname === '/'
                  ? 'bg-white text-blue-600 font-semibold'
                  : 'hover:bg-blue-500'
              }`}
            >
              Submit Ticket
            </Link>
            <Link
              to="/admin"
              className={`px-4 py-2 rounded-md transition-colors ${
                location.pathname === '/admin'
                  ? 'bg-white text-blue-600 font-semibold'
                  : 'hover:bg-blue-500'
              }`}
            >
              Admin Dashboard
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<UserForm />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <p className="text-center text-gray-500 text-sm">
              Built with React, Node.js, and AI (DistilBERT + Flan-T5) • Hackathon Project 2024
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
