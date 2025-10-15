/**
 * Admin Dashboard Component
 * Displays all tickets with AI analysis and admin controls
 */

import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingTicket, setEditingTicket] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTickets();
    fetchStats();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/get_tickets`);
      setTickets(response.data.tickets || []);
      setError(null);
    } catch (err) {
      setError('Failed to fetch tickets');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/stats`);
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleUpdateTicket = async (ticketId, updates) => {
    try {
      setLoading(true);
      await axios.put(`${API_URL}/update_ticket/${ticketId}`, updates);
      await fetchTickets();
      await fetchStats();
      setEditingTicket(null);
      
      // Show success message
      const statusMsg = updates.status ? ` Status updated to "${updates.status}"` : '';
      alert(`✅ Ticket updated successfully!${statusMsg}`);
    } catch (err) {
      alert('❌ Failed to update ticket: ' + (err.response?.data?.error || err.message));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReanalyze = async (ticketId) => {
    try {
      setLoading(true);
      const confirmed = window.confirm('Re-analyze this ticket with AI? This will replace the current AI response.');
      if (!confirmed) {
        setLoading(false);
        return;
      }
      
      await axios.post(`${API_URL}/analyze_ticket/${ticketId}`);
      await fetchTickets();
      await fetchStats();
      alert('✅ Ticket re-analyzed successfully!');
    } catch (err) {
      alert('❌ Failed to re-analyze ticket: ' + (err.response?.data?.error || err.message));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryBadge = (category) => {
    const badges = {
      auto_resolvable: 'bg-green-100 text-green-800 border-green-300',
      needs_user_input: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      critical: 'bg-red-100 text-red-800 border-red-300'
    };
    return badges[category] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-gray-100 text-gray-800',
      auto_resolved: 'bg-green-100 text-green-800',
      needs_review: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-blue-100 text-blue-800',
      escalated: 'bg-red-100 text-red-800',
      closed: 'bg-gray-100 text-gray-600'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const filteredTickets = tickets.filter(ticket => {
    if (filter === 'all') return true;
    if (filter === 'pending') return ticket.status === 'pending' || ticket.status === 'needs_review';
    if (filter === 'resolved') return ticket.status === 'auto_resolved' || ticket.status === 'approved';
    if (filter === 'critical') return ticket.category === 'critical';
    return true;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <svg className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-gray-600">Loading tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h2>
        <p className="text-gray-600">Manage and review AI-analyzed tickets</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Total Tickets</div>
            <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
          </div>
          <div className="bg-green-50 rounded-lg shadow p-6">
            <div className="text-sm text-green-600 mb-1">Auto Resolved</div>
            <div className="text-3xl font-bold text-green-700">{stats.auto_resolved}</div>
          </div>
          <div className="bg-yellow-50 rounded-lg shadow p-6">
            <div className="text-sm text-yellow-600 mb-1">Needs Review</div>
            <div className="text-3xl font-bold text-yellow-700">{stats.needs_review}</div>
          </div>
          <div className="bg-red-50 rounded-lg shadow p-6">
            <div className="text-sm text-red-600 mb-1">Critical</div>
            <div className="text-3xl font-bold text-red-700">{stats.categories?.critical || 0}</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Filter:</span>
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({tickets.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'pending' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('resolved')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'resolved' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Resolved
          </button>
          <button
            onClick={() => setFilter('critical')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'critical' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Critical
          </button>
          <button
            onClick={fetchTickets}
            className="ml-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Tickets List */}
      {filteredTickets.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 text-lg">No tickets found</p>
          <p className="text-gray-400 text-sm mt-2">Submit a ticket to see it here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onUpdate={handleUpdateTicket}
              onReanalyze={handleReanalyze}
              getCategoryBadge={getCategoryBadge}
              getStatusBadge={getStatusBadge}
              isEditing={editingTicket === ticket.id}
              setEditing={setEditingTicket}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TicketCard({ ticket, onUpdate, onReanalyze, getCategoryBadge, getStatusBadge, isEditing, setEditing }) {
  const [editedResponse, setEditedResponse] = useState(ticket.ai_response || '');
  const [adminNotes, setAdminNotes] = useState(ticket.admin_notes || '');

  const handleSave = () => {
    onUpdate(ticket.id, {
      ai_response: editedResponse,
      admin_notes: adminNotes
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">Ticket #{ticket.id}</h3>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(ticket.status)}`}>
              {ticket.status.replace('_', ' ').toUpperCase()}
            </span>
            {ticket.category && (
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getCategoryBadge(ticket.category)}`}>
                {ticket.category.replace('_', ' ').toUpperCase()}
              </span>
            )}
          </div>
          <div className="text-sm text-gray-600">
            <span className="font-medium">{ticket.name}</span> • {ticket.email}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {new Date(ticket.created_at).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Description:</h4>
        <p className="text-gray-700 bg-gray-50 p-3 rounded-md">{ticket.description}</p>
      </div>

      {/* AI Response */}
      {ticket.ai_response && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">🤖 AI Response:</h4>
          {isEditing ? (
            <textarea
              value={editedResponse}
              onChange={(e) => setEditedResponse(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              rows="4"
            />
          ) : (
            <div className="text-gray-700 bg-blue-50 p-3 rounded-md border border-blue-200 whitespace-pre-wrap">
              {ticket.ai_response}
            </div>
          )}
        </div>
      )}

      {/* Admin Notes */}
      {(isEditing || ticket.admin_notes) && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">📝 Admin Notes:</h4>
          {isEditing ? (
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              rows="2"
              placeholder="Add internal notes..."
            />
          ) : (
            <p className="text-gray-700 bg-yellow-50 p-3 rounded-md border border-yellow-200">
              {ticket.admin_notes}
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-2 pt-4 border-t">
        {isEditing ? (
          <>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
            >
              ✅ Save Changes
            </button>
            <button
              onClick={() => setEditing(null)}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 text-sm font-medium"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setEditing(ticket.id)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
            >
              ✏️ Edit Response
            </button>
            <button
              onClick={() => onUpdate(ticket.id, { status: 'approved' })}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
            >
              ✅ Approve
            </button>
            <button
              onClick={() => onUpdate(ticket.id, { status: 'escalated' })}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium"
            >
              🚨 Escalate
            </button>
            <button
              onClick={() => onReanalyze(ticket.id)}
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm font-medium"
            >
              🔄 Re-analyze
            </button>
            <button
              onClick={() => onUpdate(ticket.id, { status: 'closed' })}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm font-medium"
            >
              Close
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
