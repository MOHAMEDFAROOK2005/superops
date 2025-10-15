/**
 * User Form Component
 * Allows users to submit support tickets
 */

import React, { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function UserForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    description: ''
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Format AI response for better display
  const formatResponse = (text) => {
    if (!text) return '';
    
    let html = '';
    const lines = text.split('\n');
    let inList = false;
    let listType = null; // 'ul' or 'ol'
    
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      // Handle bold text **text**
      line = line.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>');
      
      // Check if it's a bullet point
      if (trimmed.startsWith('•')) {
        if (!inList || listType !== 'ul') {
          if (inList) html += listType === 'ol' ? '</ol>' : '</ul>';
          html += '<ul class="list-disc list-inside space-y-1 my-2 ml-4">';
          inList = true;
          listType = 'ul';
        }
        html += `<li class="text-gray-700">${trimmed.substring(1).trim()}</li>`;
      }
      // Check if it's a numbered list
      else if (/^\d+\./.test(trimmed)) {
        if (!inList || listType !== 'ol') {
          if (inList) html += listType === 'ol' ? '</ol>' : '</ul>';
          html += '<ol class="list-decimal list-inside space-y-1 my-2 ml-4">';
          inList = true;
          listType = 'ol';
        }
        html += `<li class="text-gray-700">${trimmed.replace(/^\d+\.\s*/, '')}</li>`;
      }
      // Regular line
      else {
        if (inList) {
          html += listType === 'ol' ? '</ol>' : '</ul>';
          inList = false;
          listType = null;
        }
        
        if (trimmed === '') {
          html += '<br/>';
        } else {
          // Check if it looks like a heading (all caps or starts with **)
          if (trimmed === trimmed.toUpperCase() && trimmed.length > 0 && /^[A-Z\s:]+$/.test(trimmed)) {
            html += `<div class="font-bold text-gray-900 mt-3 mb-1">${line}</div>`;
          } else {
            html += `<div class="text-gray-700">${line}</div>`;
          }
        }
      }
    });
    
    // Close any open lists
    if (inList) {
      html += listType === 'ol' ? '</ol>' : '</ul>';
    }
    
    return html;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post(`${API_URL}/submit_ticket`, formData);
      setResult(response.data);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        description: ''
      });
      
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit ticket. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryBadge = (category) => {
    const badges = {
      auto_resolvable: 'bg-green-100 text-green-800',
      needs_user_input: 'bg-yellow-100 text-yellow-800',
      critical: 'bg-red-100 text-red-800'
    };
    return badges[category] || 'bg-gray-100 text-gray-800';
  };

  const getCategoryIcon = (category) => {
    const icons = {
      auto_resolvable: '✅',
      needs_user_input: '❓',
      critical: '🚨'
    };
    return icons[category] || '📝';
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Submit a Support Ticket</h2>
        <p className="text-gray-600">Our AI will analyze your request and provide instant assistance</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Field */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Your Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="John Doe"
            />
          </div>

          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="john@example.com"
            />
          </div>

          {/* Description Field */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Describe Your Issue *
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="6"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Please describe your issue in detail..."
            />
            <p className="mt-1 text-sm text-gray-500">
              Be as specific as possible to help our AI provide the best assistance
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className={`w-full py-3 px-4 rounded-md text-white font-semibold transition-colors ${
              submitting
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {submitting ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing with AI...
              </span>
            ) : (
              '🚀 Submit Ticket'
            )}
          </button>
        </form>

        {/* Error Message */}
        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800 flex items-center">
              <span className="mr-2">❌</span>
              {error}
            </p>
          </div>
        )}

        {/* Success Result */}
        {result && (
          <div className="mt-6 p-6 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center mb-4">
              <span className="text-2xl mr-2">✅</span>
              <h3 className="text-lg font-semibold text-green-900">Ticket Submitted Successfully!</h3>
            </div>
            
            <div className="space-y-3">
              <p className="text-green-800">
                <strong>Ticket ID:</strong> #{result.ticket?.id}
              </p>
              
              {result.ticket?.category && (
                <div>
                  <strong className="text-green-800">AI Classification:</strong>
                  <span className={`ml-2 px-3 py-1 rounded-full text-sm font-medium ${getCategoryBadge(result.ticket.category)}`}>
                    {getCategoryIcon(result.ticket.category)} {result.ticket.category.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              )}
              
              {result.ticket?.ai_response && (
                <div className="mt-4 p-5 bg-gradient-to-br from-blue-50 to-white rounded-lg border-2 border-blue-200 shadow-md">
                  <div className="flex items-center mb-3">
                    <span className="text-2xl mr-2">🤖</span>
                    <strong className="text-blue-900 text-lg">AI Response</strong>
                  </div>
                  <div 
                    className="prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: formatResponse(result.ticket.ai_response) }}
                  />
                </div>
              )}
              
              {result.warning && (
                <p className="text-yellow-700 text-sm mt-2">
                  ⚠️ {result.warning}
                </p>
              )}
              
              <p className="text-green-700 text-sm mt-4">
                We've received your ticket and our team will follow up if needed. Check the Admin Dashboard to see all tickets.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Example Tickets */}
      <div className="mt-8 bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 Example Tickets</h3>
        <div className="space-y-2 text-sm text-blue-800">
          <p>• "How do I reset my password?"</p>
          <p>• "The system is completely down and no one can log in!"</p>
          <p>• "I'm having an issue but I'm not sure what's causing it"</p>
        </div>
      </div>
    </div>
  );
}

export default UserForm;
