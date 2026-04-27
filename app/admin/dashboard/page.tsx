'use client';

import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { EquipmentCard } from '../../components/EquipmentCard';
import Link from 'next/link';
import { 
  Package, 
  ClipboardList, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  TrendingUp,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Timer
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { 
    equipment, 
    borrowRequests, 
    getMostBorrowed, 
    getOverdueRequests
  } = useData();

  const totalEquipment = equipment.reduce((sum, e) => sum + e.quantity, 0);
  const currentlyBorrowed = borrowRequests
    .filter(r => r.status === 'approved')
    .reduce((sum, r) => sum + r.quantity, 0);
  const available = totalEquipment - currentlyBorrowed;
  const pendingCount = borrowRequests.filter(r => r.status === 'pending').length;

  const mostBorrowed = getMostBorrowed(5);
  const overdueRequests = getOverdueRequests();
  const recentPending = borrowRequests
    .filter(r => r.status === 'pending')
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Admin Dashboard</h2>
        <p className="text-gray-600">Welcome back, {user?.name}! Here's the system overview.</p>
      </div>

      {/* Overdue Alert */}
      {overdueRequests.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900">
                Overdue Equipment ({overdueRequests.length})
              </h3>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {overdueRequests.slice(0, 6).map(request => {
                  const daysOverdue = Math.ceil(
                    (new Date().getTime() - new Date(request.returnDate).getTime()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <div key={request.id} className="bg-white rounded p-2 text-sm">
                      <p className="font-medium text-gray-900">{request.equipmentName}</p>
                      <p className="text-red-600">{daysOverdue} days overdue</p>
                      <p className="text-gray-500">Borrower: {request.userName}</p>
                    </div>
                  );
                })}
              </div>
              {overdueRequests.length > 6 && (
                <Link 
                  href="/admin/borrow"
                  className="inline-block mt-2 text-sm text-red-700 hover:text-red-800"
                >
                  View all overdue items →
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Equipment */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Equipment</p>
              <p className="text-2xl font-bold text-gray-900">{equipment.length}</p>
              <p className="text-xs text-gray-400 mt-1">{totalEquipment} items</p>
            </div>
            <div className="p-3 bg-purple-500 rounded-lg">
              <Package className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Currently Borrowed */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Currently Borrowed</p>
              <p className="text-2xl font-bold text-gray-900">{currentlyBorrowed}</p>
              <p className="text-xs text-gray-400 mt-1">
                {totalEquipment > 0 ? Math.round((currentlyBorrowed / totalEquipment) * 100) : 0}% of inventory
              </p>
            </div>
            <div className="p-3 bg-yellow-500 rounded-lg">
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Available */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Available</p>
              <p className="text-2xl font-bold text-gray-900">{available}</p>
              <p className="text-xs text-gray-400 mt-1">
                {totalEquipment > 0 ? Math.round((available / totalEquipment) * 100) : 0}% in stock
              </p>
            </div>
            <div className="p-3 bg-green-500 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Pending Requests */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Pending Requests</p>
              <p className="text-2xl font-bold text-gray-900">{pendingCount}</p>
              <p className="text-xs text-gray-400 mt-1">Awaiting approval</p>
            </div>
            <div className="p-3 bg-orange-500 rounded-lg">
              <Timer className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Most Borrowed Equipment */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            Most Borrowed Equipment
          </h3>
        </div>
        
        {mostBorrowed.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Package className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm">No borrowing data yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {mostBorrowed.map((item, index) => (
              <div key={item.equipment.id} className="relative">
                <div className="absolute -top-2 -left-2 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-sm z-10">
                  #{index + 1}
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <img 
                    src={item.equipment.image} 
                    alt={item.equipment.name}
                    className="w-full h-24 object-cover rounded-lg mb-3"
                  />
                  <h4 className="font-medium text-gray-900 truncate">{item.equipment.name}</h4>
                  <p className="text-sm text-gray-500">{item.equipment.category}</p>
                  <p className="text-sm font-medium text-purple-600 mt-1">
                    {item.borrowCount} borrows
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Pending Requests */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Pending Requests</h3>
          <Link 
            href="/admin/borrow"
            className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
          >
            View all
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {recentPending.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm">No pending requests</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Borrower</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Equipment</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentPending.map(request => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{request.userName}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{request.equipmentName}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(request.borrowDate).toLocaleDateString()} - {new Date(request.returnDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{request.quantity}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status="pending" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link 
          href="/admin/equipment"
          className="flex items-center gap-4 p-6 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Package className="w-8 h-8" />
          <div>
            <h3 className="font-semibold">Manage Equipment</h3>
            <p className="text-sm text-purple-100">Add or edit gym equipment</p>
          </div>
        </Link>

        <Link 
          href="/admin/borrow"
          className="flex items-center gap-4 p-6 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
        >
          <ClipboardList className="w-8 h-8" />
          <div>
            <h3 className="font-semibold">Review Requests</h3>
            <p className="text-sm text-orange-100">Approve or reject borrow requests</p>
          </div>
        </Link>
        <Link 
          href="/admin/history"
          className="flex items-center gap-4 p-6 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <TrendingUp className="w-8 h-8" />
          <div>
            <h3 className="font-semibold">View Reports</h3>
            <p className="text-sm text-green-100">Export data and analytics</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
