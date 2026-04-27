'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { StatCard } from '../../components/StatCard';
import { EquipmentCard } from '../../components/EquipmentCard';
import { StatusBadge } from '../../components/StatusBadge';
import { Clock, Package, CheckCircle, XCircle, AlertTriangle, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function BorrowerDashboard() {
  const { user } = useAuth();
  const { getUserRequests, getOverdueRequests, equipment } = useData();

  const userRequests = user ? getUserRequests(user.id) : [];
  const overdueRequests = getOverdueRequests().filter(r => r.userId === user?.id);
  
  const pendingCount = userRequests.filter(r => r.status === 'pending').length;
  const activeCount = userRequests.filter(r => r.status === 'approved').length;
  const returnedCount = userRequests.filter(r => r.status === 'returned').length;
  const rejectedCount = userRequests.filter(r => r.status === 'rejected').length;

  const activeBorrows = userRequests.filter(r => r.status === 'approved').slice(0, 3);
  const recentRequests = userRequests.slice(0, 5);

  const getDaysRemaining = (returnDate: string) => {
    const today = new Date();
    const return_ = new Date(returnDate);
    const diff = Math.ceil((return_.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}!</h2>
        <p className="text-gray-700 font-medium">Here's what's happening with your equipment borrows.</p>
      </div>

      {/* Overdue Alert */}
      {overdueRequests.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900">Overdue Equipment</h3>
              <p className="text-sm text-red-700 mt-1">
                You have {overdueRequests.length} overdue item(s). Please return them as soon as possible.
              </p>
              <div className="mt-2 space-y-1">
                {overdueRequests.map(request => (
                  <p key={request.id} className="text-sm text-violet-100">
                    • {request.equipmentName} (Due: {new Date(request.returnDate).toLocaleDateString()})
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Equipment" value={equipment.length} icon={Package} color="purple" />
        <StatCard title="Pending Requests" value={pendingCount} icon={Clock} color="yellow" />
        <StatCard title="Active Borrows" value={activeCount} icon={Package} color="purple" />
        <StatCard title="Returned" value={returnedCount} icon={CheckCircle} color="green" />
        <StatCard title="Rejected" value={rejectedCount} icon={XCircle} color="red" />
      </div>

      {/* Active Borrows */}
      {activeBorrows.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Active Borrows</h3>
            <Link href="/borrow" className="text-sm text-purple-600 hover:text-purple-700">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {activeBorrows.map(request => {
              const daysRemaining = getDaysRemaining(request.returnDate);
              const isOverdue = daysRemaining < 0;
              
              return (
                <div 
                  key={request.id} 
                  className={`flex items-center gap-4 p-4 rounded-lg border ${
                    isOverdue ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <img 
                    src={request.equipmentImage} 
                    alt={request.equipmentName}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{request.equipmentName}</h4>
                    <p className="text-sm text-gray-700 font-medium">Quantity: {request.quantity}</p>
                  </div>
                  <div className="text-right">
                    <div className={`flex items-center gap-1 text-sm font-medium ${isOverdue ? 'text-red-600' : 'text-gray-700'}`}>
                      <Calendar className="w-4 h-4" />
                      <span>
                        {isOverdue 
                          ? `${Math.abs(daysRemaining)} days overdue`
                          : daysRemaining === 0 
                            ? 'Due today'
                            : `${daysRemaining} days left`
                        }
                      </span>
                    </div>
                    <p className="text-xs text-gray-700 font-medium mt-1">
                      Return by {new Date(request.returnDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Requests */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Requests</h3>
          <Link href="/borrow" className="text-sm text-purple-600 hover:text-purple-700">
            View all
          </Link>
        </div>
        {recentRequests.length === 0 ? (
          <p className="text-gray-700 font-medium text-center py-8">No requests yet. Browse equipment to start borrowing!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentRequests.map(request => (
                  <tr key={request.id} className="hover:bg-gray-50">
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
                    <td className="px-4 py-3 text-sm text-gray-700 font-medium">
                      {new Date(request.borrowDate).toLocaleDateString()} - {new Date(request.returnDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 font-medium">{request.quantity}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={request.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link 
          href="/equipment"
          className="flex items-center gap-4 p-6 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
        >
          <Package className="w-8 h-8" />
          <div>
            <h3 className="font-semibold">Browse Equipment</h3>
            <p className="text-sm text-purple-100">Find and borrow sports equipment</p>
          </div>
        </Link>
        <Link 
          href="/history"
          className="flex items-center gap-4 p-6 bg-white text-gray-900 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Clock className="w-8 h-8 text-gray-600" />
          <div>
            <h3 className="font-semibold">View History</h3>
            <p className="text-sm text-gray-700 font-medium">See your complete borrowing history</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
