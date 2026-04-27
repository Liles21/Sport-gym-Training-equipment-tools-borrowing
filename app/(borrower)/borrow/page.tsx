'use client';

import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { StatusBadge } from '../../components/StatusBadge';
import { Calendar, Package, Clock, Filter, XCircle } from 'lucide-react';
import { RequestStatus } from '../../types';

export default function MyRequests() {
  const { user } = useAuth();
  const { getUserRequests } = useData();
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'all'>('all');

  const allRequests = user ? getUserRequests(user.id) : [];
  const requests = statusFilter === 'all' 
    ? allRequests 
    : allRequests.filter(r => r.status === statusFilter);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'approved': return <Package className="w-5 h-5 text-blue-500" />;
      case 'returned': return <Calendar className="w-5 h-5 text-green-500" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filterTabs: { label: string; value: RequestStatus | 'all' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
    { label: 'Returned', value: 'returned' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">My Requests</h2>
        <p className="text-gray-600">Track your equipment borrowing requests.</p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-gray-500 mr-2">
            <Filter className="w-4 h-4" />
            <span className="text-sm">Filter:</span>
          </div>
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                statusFilter === tab.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-900 font-medium">No requests found</p>
          <p className="text-sm text-gray-500 mt-1">You haven't made any borrowing requests yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map(request => (
            <div key={request.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row gap-6">
                {/* Image */}
                <img 
                  src={request.equipmentImage} 
                  alt={request.equipmentName}
                  className="w-full sm:w-32 h-32 object-cover rounded-lg"
                />

                {/* Details */}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{request.equipmentName}</h3>
                      <p className="text-sm text-gray-500">Request ID: {request.id}</p>
                    </div>
                    <StatusBadge status={request.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Quantity</p>
                      <p className="font-medium">{request.quantity}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Borrow Date</p>
                      <p className="font-medium">{formatDate(request.borrowDate)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Return Date</p>
                      <p className="font-medium">{formatDate(request.returnDate)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Requested</p>
                      <p className="font-medium">{formatDate(request.createdAt)}</p>
                    </div>
                  </div>

                  {request.status === 'approved' && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>Active Borrow:</strong> Please return by {formatDate(request.returnDate)}
                      </p>
                    </div>
                  )}

                  {request.status === 'rejected' && (
                    <div className="mt-4 p-3 bg-red-50 rounded-lg">
                      <p className="text-sm text-red-800">
                        This request was rejected. You may try borrowing again or contact an admin for more information.
                      </p>
                    </div>
                  )}

                  {request.status === 'returned' && request.returnedAt && (
                    <div className="mt-4 p-3 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-800">
                        <strong>Returned:</strong> {formatDate(request.returnedAt)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
