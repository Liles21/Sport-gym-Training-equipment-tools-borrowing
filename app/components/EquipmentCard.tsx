'use client';

import { Equipment } from '../types';
import { Edit, Trash2, Package, Plus } from 'lucide-react';

interface EquipmentCardProps {
  equipment: Equipment;
  onEdit?: (equipment: Equipment) => void;
  onDelete?: (equipment: Equipment) => void;
  onBorrow?: (equipment: Equipment) => void;
  showActions?: boolean;
  showBorrowButton?: boolean;
  isAvailable?: boolean;
}

export function EquipmentCard({ 
  equipment, 
  onEdit, 
  onDelete, 
  onBorrow,
  showActions = false,
  showBorrowButton = false,
  isAvailable = true
}: EquipmentCardProps) {
  const isLowStock = equipment.available > 0 && equipment.available <= 3;
  
  return (
    <div className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      <div className="relative h-44 bg-gray-100 flex-shrink-0 overflow-hidden">
        {equipment.image ? (
          <img 
            src={equipment.image} 
            alt={equipment.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-100 to-gray-200">
            <Package className="w-14 h-14 text-gray-300" />
          </div>
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Category badge - top left */}
        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
          {equipment.category}
        </span>
        
        {/* Available badge - top right */}
        <span className={`absolute top-3 right-3 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm backdrop-blur-sm ${
          equipment.available === 0 
            ? 'bg-red-100/95 text-red-700' 
            : isLowStock
              ? 'bg-amber-100/95 text-amber-700'
              : 'bg-emerald-100/95 text-emerald-700'
        }`}>
          {equipment.available === 0 ? 'Out of Stock' : isLowStock ? 'Low Stock' : `${equipment.available} available`}
        </span>
      </div>
      
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-purple-600 transition-colors">{equipment.name}</h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1 leading-relaxed">{equipment.description}</p>
        
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          {showActions && (
            <>
              <button
                onClick={() => onEdit?.(equipment)}
                className="flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-purple-600 bg-purple-50 rounded-xl hover:bg-purple-100 hover:scale-105 active:scale-95 transition-all"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => onDelete?.(equipment)}
                className="flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-xl hover:bg-red-100 hover:scale-105 active:scale-95 transition-all"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </>
          )}
          
          {showBorrowButton && (
            <>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">Total</span>
                <span className="text-sm font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded-lg">{equipment.quantity}</span>
              </div>
              <button
                onClick={() => onBorrow?.(equipment)}
                disabled={!isAvailable || equipment.available === 0}
                className={`flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold rounded-xl transition-all active:scale-95 ${
                  isAvailable && equipment.available > 0
                    ? 'text-white bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 shadow-md hover:shadow-lg shadow-purple-500/20'
                    : 'text-gray-400 bg-gray-100 cursor-not-allowed'
                }`}
              >
                {equipment.available > 0 && <Plus className="w-4 h-4" />}
                {equipment.available === 0 ? 'Unavailable' : 'Request'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
