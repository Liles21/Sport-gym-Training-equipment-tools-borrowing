'use client';

import { useState, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { StatusBadge } from '../../components/StatusBadge';
import { Search, Download, FileSpreadsheet, Clock, CheckCircle, Package } from 'lucide-react';

export default function AdminHistory() {
  const { borrowRequests, equipment } = useData();
  const { getAllUsers } = useAuth();
  
  const [searchQuery, setSearchQuery] = useState('');

  const users = getAllUsers();

  // Filter and sort requests
  const filteredRequests = useMemo(() => {
    return borrowRequests.filter(request => {
      const borrower = users.find(u => u.id === request.userId);
      const searchLower = searchQuery.toLowerCase();
      return (
        request.equipmentName.toLowerCase().includes(searchLower) ||
        request.userName.toLowerCase().includes(searchLower) ||
        borrower?.email.toLowerCase().includes(searchLower)
      );
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [borrowRequests, users, searchQuery]);

  // Stats
  const totalRequests = filteredRequests.length;
  const completedRequests = filteredRequests.filter(r => r.status === 'returned').length;
  const activeRequests = filteredRequests.filter(r => r.status === 'approved').length;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Borrower', 'Email', 'Equipment', 'Category', 'Quantity', 'Borrow Date', 'Return Date', 'Status', 'Approved At', 'Returned At'];
    
    const rows = filteredRequests.map(request => {
      const borrower = users.find(u => u.id === request.userId);
      const equip = equipment.find(e => e.id === request.equipmentId);
      return [
        formatDate(request.createdAt),
        request.userName,
        borrower?.email || '',
        request.equipmentName,
        equip?.category || '',
        request.quantity,
        formatDate(request.borrowDate),
        formatDate(request.returnDate),
        request.status,
        request.approvedAt ? formatDate(request.approvedAt) : '',
        request.returnedAt ? formatDate(request.returnedAt) : ''
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `borrow-history-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
        <p className="text-gray-600">Complete record of all equipment borrow transactions.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalRequests}</p>
              <p className="text-xs text-gray-500">Total Requests</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{completedRequests}</p>
              <p className="text-xs text-gray-500">Completed</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeRequests}</p>
              <p className="text-xs text-gray-500">Active Borrows</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Export */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by borrower or equipment..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={exportToCSV}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Download className="w-5 h-5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {filteredRequests.length === 0 ? (
          <div className="p-12 text-center">
            <FileSpreadsheet className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No transactions found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Borrower</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Equipment</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredRequests.map(request => {
                  const borrower = users.find(u => u.id === request.userId);
                  
                  return (
                    <tr key={request.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {formatDate(request.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-gray-900">{request.userName}</p>
                          <p className="text-xs text-gray-500">{borrower?.email}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img 
                            src={request.equipmentImage} 
                            alt={request.equipmentName}
                            className="w-10 h-10 rounded object-cover"
                          />
                          <span className="font-medium text-gray-900">{request.equipmentName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {formatDate(request.borrowDate)} - {formatDate(request.returnDate)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{request.quantity}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={request.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-sm text-gray-500">
          Showing {filteredRequests.length} transactions
        </div>
      </div>
    </div>
  );
}
