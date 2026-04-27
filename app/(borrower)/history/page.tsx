'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { StatusBadge } from '../../components/StatusBadge';
import { Package, CheckCircle, Clock, Calendar, TrendingUp } from 'lucide-react';

export default function BorrowerHistory() {
  const { user } = useAuth();
  const { getUserRequests } = useData();

  const requests = user ? getUserRequests(user.id) : [];

  const totalRequests = requests.length;
  const totalBorrows = requests.reduce((sum, r) => sum + r.quantity, 0);
  const completedReturns = requests.filter(r => r.status === 'returned').length;
  const activeBorrows = requests.filter(r => r.status === 'approved').length;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">My Borrowing History</h2>
        <p className="text-gray-700 font-medium">Complete timeline of all your equipment borrow activities.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalRequests}</p>
              <p className="text-xs text-gray-700 font-semibold">Total Requests</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalBorrows}</p>
              <p className="text-xs text-gray-700 font-semibold">Items Borrowed</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{completedReturns}</p>
              <p className="text-xs text-gray-700 font-semibold">Completed Returns</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeBorrows}</p>
              <p className="text-xs text-gray-700 font-semibold">Active Borrows</p>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Borrowing Timeline</h3>
        </div>
        
        {requests.length === 0 ? (
          <div className="p-12 text-center">
            <Clock className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-700 font-medium">No borrowing history yet.</p>
          </div>
        ) : (
          <div className="p-6">
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
              
              <div className="space-y-6">
                {requests.map((request, index) => (
                  <div key={request.id} className="relative flex gap-4">
                    {/* Timeline dot */}
                    <div className={`absolute left-2 w-5 h-5 rounded-full border-2 border-white ${
                      request.status === 'returned' ? 'bg-green-500' :
                      request.status === 'approved' ? 'bg-blue-500' :
                      request.status === 'rejected' ? 'bg-red-500' :
                      'bg-yellow-500'
                    }`} />
                    
                    {/* Content */}
                    <div className="ml-10 flex-1">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <img 
                              src={request.equipmentImage} 
                              alt={request.equipmentName}
                              className="w-12 h-12 rounded object-cover"
                            />
                            <div>
                              <h4 className="font-medium text-gray-900">{request.equipmentName}</h4>
                              <p className="text-sm text-gray-700 font-medium">
                                {request.quantity} item(s) • {formatDate(request.borrowDate)} - {formatDate(request.returnDate)}
                              </p>
                            </div>
                          </div>
                          <StatusBadge status={request.status} />
                        </div>
                        
                        <div className="mt-3 flex items-center gap-4 text-sm text-gray-700 font-medium">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Requested: {formatDate(request.createdAt)}
                          </span>
                          {request.approvedAt && (
                            <span className="flex items-center gap-1">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              Approved: {formatDate(request.approvedAt)}
                            </span>
                          )}
                          {request.returnedAt && (
                            <span className="flex items-center gap-1">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              Returned: {formatDate(request.returnedAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
