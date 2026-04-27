'use client';

import { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { StatusBadge } from '../../components/StatusBadge';
import { BorrowRequest, RequestStatus } from '../../types';
import { CheckCircle, XCircle, RotateCcw, Filter, AlertCircle, Calendar, User, Package, Clock } from 'lucide-react';

export default function ManageBorrowRequests() {
  const { borrowRequests, updateRequestStatus, getOverdueRequests } = useData();
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'all'>('all');

  const overdueRequests = getOverdueRequests();
  const overdueIds = new Set(overdueRequests.map(r => r.id));

  const filteredRequests = borrowRequests.filter(request => {
    if (statusFilter === 'all') return true;
    return request.status === statusFilter;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const getDaysRemaining = (returnDate: string) => {
    const today = new Date();
    const return_ = new Date(returnDate);
    const diff = Math.ceil((return_.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const handleApprove = (request: BorrowRequest) => {
    updateRequestStatus(request.id, 'approved');
  };

  const handleReject = (request: BorrowRequest) => {
    updateRequestStatus(request.id, 'rejected');
  };

  const handleReturn = (request: BorrowRequest) => {
    updateRequestStatus(request.id, 'returned');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const pendingCount = borrowRequests.filter(r => r.status === 'pending').length;
  const approvedCount = borrowRequests.filter(r => r.status === 'approved').length;
  const rejectedCount = borrowRequests.filter(r => r.status === 'rejected').length;
  const returnedCount = borrowRequests.filter(r => r.status === 'returned').length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Manage Borrow Requests</h2>
        <p className="text-gray-600">Review, approve, and track all equipment borrow requests.</p>
      </div>

      {/* Status Counts - Clickable Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* All */}
        <button
          onClick={() => setStatusFilter('all')}
          className={`bg-white rounded-xl shadow-sm border p-5 text-left transition-all ${
            statusFilter === 'all' ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <p className="text-2xl font-bold text-gray-700">{borrowRequests.length}</p>
          <p className="text-sm text-gray-500 mt-1">All Requests</p>
        </button>

        {/* Pending */}
        <button
          onClick={() => setStatusFilter('pending')}
          className={`bg-white rounded-xl shadow-sm border p-5 text-left transition-all ${
            statusFilter === 'pending' ? 'border-yellow-500 ring-2 ring-yellow-100' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <p className="text-2xl font-bold text-yellow-500">{pendingCount}</p>
          <p className="text-sm text-gray-500 mt-1">Pending</p>
        </button>

        {/* Approved */}
        <button
          onClick={() => setStatusFilter('approved')}
          className={`bg-white rounded-xl shadow-sm border p-5 text-left transition-all ${
            statusFilter === 'approved' ? 'border-green-500 ring-2 ring-green-100' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <p className="text-2xl font-bold text-green-500">{approvedCount}</p>
          <p className="text-sm text-gray-500 mt-1">Approved</p>
        </button>

        {/* Returned */}
        <button
          onClick={() => setStatusFilter('returned')}
          className={`bg-white rounded-xl shadow-sm border p-5 text-left transition-all ${
            statusFilter === 'returned' ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <p className="text-2xl font-bold text-blue-500">{returnedCount}</p>
          <p className="text-sm text-gray-500 mt-1">Returned</p>
        </button>

        {/* Rejected */}
        <button
          onClick={() => setStatusFilter('rejected')}
          className={`bg-white rounded-xl shadow-sm border p-5 text-left transition-all ${
            statusFilter === 'rejected' ? 'border-red-500 ring-2 ring-red-100' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <p className="text-2xl font-bold text-red-500">{rejectedCount}</p>
          <p className="text-sm text-gray-500 mt-1">Rejected</p>
        </button>
      </div>

      {/* Overdue Section */}
      {overdueRequests.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <h3 className="font-semibold text-red-900">Overdue Items ({overdueRequests.length})</h3>
          </div>
          <div className="space-y-2">
            {overdueRequests.map(request => {
              const daysOverdue = Math.abs(getDaysRemaining(request.returnDate));
              return (
                <div key={request.id} className="flex items-center justify-between bg-white rounded-lg p-3">
                  <div className="flex items-center gap-3">
                    <img 
                      src={request.equipmentImage} 
                      alt={request.equipmentName}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div>
                      <p className="font-medium text-gray-900">{request.equipmentName}</p>
                      <p className="text-sm text-gray-500">Borrower: {request.userName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-red-600 font-medium">{daysOverdue} days overdue</span>
                    <button
                      onClick={() => handleReturn(request)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Mark Returned
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center gap-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <div className="flex gap-2 flex-wrap">
            {(['all', 'pending', 'approved', 'returned', 'rejected'] as const).map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                  statusFilter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All Requests' : status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Requests List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {filteredRequests.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No requests found.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredRequests.map(request => {
              const isOverdue = overdueIds.has(request.id);
              const daysRemaining = getDaysRemaining(request.returnDate);

              return (
                <div 
                  key={request.id} 
                  className={`p-6 ${isOverdue && request.status === 'approved' ? 'bg-red-50' : ''}`}
                >
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Equipment Image */}
                    <img 
                      src={request.equipmentImage} 
                      alt={request.equipmentName}
                      className="w-full lg:w-32 h-32 object-cover rounded-lg"
                    />

                    {/* Request Details */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{request.equipmentName}</h3>
                          <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <User className="w-4 h-4" />
                              {request.userName}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              Requested {formatDate(request.createdAt)}
                            </span>
                          </div>
                        </div>
                        <StatusBadge status={request.status} />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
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
                          <p className={`font-medium ${isOverdue ? 'text-red-600' : ''}`}>
                            {formatDate(request.returnDate)}
                            {isOverdue && ' (Overdue)'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase">Duration</p>
                          <p className="font-medium">
                            {Math.ceil((new Date(request.returnDate).getTime() - new Date(request.borrowDate).getTime()) / (1000 * 60 * 60 * 24))} days
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      {request.status === 'pending' && (
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleApprove(request)}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(request)}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </div>
                      )}

                      {request.status === 'approved' && !isOverdue && (
                        <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 p-3 rounded-lg">
                          <Clock className="w-4 h-4" />
                          <span>
                            {daysRemaining === 0 
                              ? 'Due today' 
                              : `${daysRemaining} days remaining until return date`
                            }
                          </span>
                          <button
                            onClick={() => handleReturn(request)}
                            className="ml-auto flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Mark Returned
                          </button>
                        </div>
                      )}

                      {request.status === 'returned' && request.returnedAt && (
                        <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-3 rounded-lg">
                          <CheckCircle className="w-4 h-4" />
                          <span>Returned on {formatDate(request.returnedAt)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
