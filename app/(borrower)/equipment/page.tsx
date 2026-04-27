'use client';

import { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { EquipmentCard } from '../../components/EquipmentCard';
import { Modal } from '../../components/Modal';
import { Equipment } from '../../types';
import { Search, Filter, X, Calendar, Package } from 'lucide-react';

export default function BrowseEquipment() {
  const { equipment, getCategories, addBorrowRequest, getAvailableCount } = useData();
  const { user } = useAuth();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [borrowQuantity, setBorrowQuantity] = useState(1);
  const [borrowDate, setBorrowDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const categories = getCategories();

  // Filter equipment
  const filteredEquipment = equipment.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
  };

  const handleBorrow = (equipment: Equipment) => {
    setSelectedEquipment(equipment);
    setBorrowQuantity(1);
    setBorrowDate('');
    setReturnDate('');
    setFormError('');
    setFormSuccess('');
  };

  const handleSubmitBorrow = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!user || !selectedEquipment) return;

    // Validate dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const borrow = new Date(borrowDate);
    const return_ = new Date(returnDate);

    if (borrow < today) {
      setFormError('Borrow date cannot be before today');
      return;
    }

    if (return_ <= borrow) {
      setFormError('Return date must be after borrow date');
      return;
    }

    // Check availability
    const available = getAvailableCount(selectedEquipment.id);
    if (borrowQuantity > available) {
      setFormError(`Only ${available} item(s) available`);
      return;
    }

    // Create borrow request
    addBorrowRequest({
      equipmentId: selectedEquipment.id,
      userId: user.id,
      userName: user.name,
      equipmentName: selectedEquipment.name,
      equipmentImage: selectedEquipment.image,
      borrowDate,
      returnDate,
      quantity: borrowQuantity
    });

    setFormSuccess('Request submitted successfully!');
    setTimeout(() => {
      setSelectedEquipment(null);
      setFormSuccess('');
    }, 1500);
  };

  // Get today's date for min date input
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Browse Equipment</h2>
        <p className="text-gray-700 font-medium">Find and borrow sports equipment for your activities.</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search equipment..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 placeholder:text-gray-600 font-medium"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none bg-white text-gray-900 font-medium"
            >
              <option value="" className="text-gray-900 font-medium">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat} className="text-gray-900 font-medium">{cat}</option>
              ))}
            </select>
          </div>
          {(searchQuery || selectedCategory) && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              <X className="w-4 h-4" />
              Clear
            </button>
          )}
        </div>
        <div className="mt-3 text-sm text-gray-700 font-medium">
          Showing <span className="text-purple-700 font-bold">{filteredEquipment.length}</span> of <span className="text-purple-700 font-bold">{equipment.length}</span> items
        </div>
      </div>

      {/* Equipment Grid */}
      {filteredEquipment.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <Package className="w-12 h-12 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No equipment found matching your criteria.</p>
          {(searchQuery || selectedCategory) && (
            <button
              onClick={clearFilters}
              className="mt-2 text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredEquipment.map(item => (
            <EquipmentCard
              key={item.id}
              equipment={item}
              onBorrow={handleBorrow}
              showBorrowButton
              isAvailable={item.available > 0}
            />
          ))}
        </div>
      )}

      {/* Borrow Modal */}
      <Modal
        isOpen={!!selectedEquipment}
        onClose={() => setSelectedEquipment(null)}
        title={`Borrow ${selectedEquipment?.name}`}
        size="md"
      >
        <form onSubmit={handleSubmitBorrow} className="space-y-4">
          {selectedEquipment && (
            <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
              <img 
                src={selectedEquipment.image} 
                alt={selectedEquipment.name}
                className="w-16 h-16 rounded object-cover"
              />
              <div>
                <p className="font-semibold text-gray-900">{selectedEquipment.name}</p>
                <p className="text-sm text-gray-700 font-medium">
                  Available: {selectedEquipment.available} / {selectedEquipment.quantity}
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Quantity (Max: {selectedEquipment?.available || 0})
            </label>
            <input
              type="number"
              min={1}
              max={selectedEquipment?.available || 1}
              value={borrowQuantity}
              onChange={(e) => setBorrowQuantity(parseInt(e.target.value) || 1)}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 font-medium"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Borrow Date
            </label>
            <input
              type="date"
              min={today}
              value={borrowDate}
              onChange={(e) => setBorrowDate(e.target.value)}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 font-medium"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Return Date
            </label>
            <input
              type="date"
              min={borrowDate || today}
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 font-medium"
            />
          </div>

          {formError && (
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{formError}</div>
          )}
          {formSuccess && (
            <div className="text-sm text-green-600 bg-green-50 p-2 rounded">{formSuccess}</div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setSelectedEquipment(null)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
