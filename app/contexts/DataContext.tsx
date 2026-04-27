'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Equipment, BorrowRequest, Notification, NotificationType, RequestStatus, User } from '../types';

interface DataContextType {
  // Equipment
  equipment: Equipment[];
  addEquipment: (equipment: Omit<Equipment, 'id' | 'available'>) => void;
  updateEquipment: (id: string, updates: Partial<Equipment>) => void;
  deleteEquipment: (id: string) => void;
  getCategories: () => string[];
  
  // Borrow Requests
  borrowRequests: BorrowRequest[];
  addBorrowRequest: (request: Omit<BorrowRequest, 'id' | 'createdAt' | 'status'>) => void;
  updateRequestStatus: (id: string, status: RequestStatus) => void;
  getUserRequests: (userId: string) => BorrowRequest[];
  getOverdueRequests: () => BorrowRequest[];
  
  // Notifications
  notifications: Notification[];
  addNotification: (userId: string, message: string, type: NotificationType) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: (userId: string) => void;
  getUnreadCount: (userId: string) => number;
  getUserNotifications: (userId: string) => Notification[];
  
  // Stats
  getMostBorrowed: (limit?: number) => { equipment: Equipment; borrowCount: number }[];
  getAvailableCount: (equipmentId: string) => number;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const EQUIPMENT_KEY = 'gym_equipment';
const REQUESTS_KEY = 'gym_borrow_requests';
const NOTIFICATIONS_KEY = 'gym_notifications';

// Demo equipment
const DEMO_EQUIPMENT: Equipment[] = [
  {
    id: 'eq-001',
    name: 'Basketball',
    category: 'Balls',
    quantity: 10,
    available: 10,
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=300&fit=crop',
    description: 'Official size 7 basketball for indoor and outdoor use.'
  },
  {
    id: 'eq-002',
    name: 'Tennis Racket',
    category: 'Rackets',
    quantity: 8,
    available: 8,
    image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=400&h=300&fit=crop',
    description: 'Lightweight graphite tennis racket with comfortable grip.'
  },
  {
    id: 'eq-003',
    name: 'Dumbbell Set (5kg)',
    category: 'Weights',
    quantity: 15,
    available: 15,
    image: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=400&h=300&fit=crop',
    description: 'Pair of 5kg rubber-coated dumbbells for strength training.'
  },
  {
    id: 'eq-004',
    name: 'Yoga Mat',
    category: 'Mats',
    quantity: 20,
    available: 20,
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=300&fit=crop',
    description: 'Non-slip exercise yoga mat, 6mm thick with carrying strap.'
  },
  {
    id: 'eq-005',
    name: 'Football',
    category: 'Balls',
    quantity: 12,
    available: 12,
    image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400&h=300&fit=crop',
    description: 'Standard size 5 football for training and matches.'
  }
];

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [borrowRequests, setBorrowRequests] = useState<BorrowRequest[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Notification function - defined early to be accessible by other functions
  const addNotification = (userId: string, message: string, type: NotificationType) => {
    const notification: Notification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [notification, ...prev]);
  };

  // Initialize from localStorage
  useEffect(() => {
    const storedEquipment = localStorage.getItem(EQUIPMENT_KEY);
    if (storedEquipment) {
      setEquipment(JSON.parse(storedEquipment));
    } else {
      setEquipment(DEMO_EQUIPMENT);
      localStorage.setItem(EQUIPMENT_KEY, JSON.stringify(DEMO_EQUIPMENT));
    }

    const storedRequests = localStorage.getItem(REQUESTS_KEY);
    if (storedRequests) {
      setBorrowRequests(JSON.parse(storedRequests));
    }

    const storedNotifications = localStorage.getItem(NOTIFICATIONS_KEY);
    if (storedNotifications) {
      setNotifications(JSON.parse(storedNotifications));
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(EQUIPMENT_KEY, JSON.stringify(equipment));
  }, [equipment]);

  useEffect(() => {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(borrowRequests));
  }, [borrowRequests]);

  useEffect(() => {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  }, [notifications]);

  // Equipment functions
  const addEquipment = useCallback((newEquipment: Omit<Equipment, 'id' | 'available'>) => {
    const equipmentItem: Equipment = {
      ...newEquipment,
      id: `eq-${Date.now()}`,
      available: newEquipment.quantity
    };
    setEquipment(prev => [...prev, equipmentItem]);
  }, []);

  const updateEquipment = useCallback((id: string, updates: Partial<Equipment>) => {
    setEquipment(prev => prev.map(item => {
      if (item.id === id) {
        const updated = { ...item, ...updates };
        // Ensure available doesn't exceed quantity
        if (updates.quantity !== undefined && updates.available === undefined) {
          const approvedCount = borrowRequests.filter(
            r => r.equipmentId === id && r.status === 'approved'
          ).reduce((sum, r) => sum + r.quantity, 0);
          updated.available = Math.max(0, updates.quantity - approvedCount);
        }
        return updated;
      }
      return item;
    }));
  }, [borrowRequests]);

  const deleteEquipment = useCallback((id: string) => {
    setEquipment(prev => prev.filter(item => item.id !== id));
  }, []);

  const getCategories = useCallback(() => {
    const categories = new Set(equipment.map(item => item.category));
    return Array.from(categories).sort();
  }, [equipment]);

  // Borrow Request functions
  const addNotificationRef = React.useRef(addNotification);

  const recalculateAvailable = useCallback((equipmentId: string) => {
    const item = equipment.find(e => e.id === equipmentId);
    if (!item) return;

    const approvedCount = borrowRequests.filter(
      r => r.equipmentId === equipmentId && r.status === 'approved'
    ).reduce((sum, r) => sum + r.quantity, 0);

    const newAvailable = Math.max(0, item.quantity - approvedCount);
    
    setEquipment(prev => prev.map(e => 
      e.id === equipmentId ? { ...e, available: newAvailable } : e
    ));
  }, [equipment, borrowRequests]);

  const addBorrowRequest = useCallback((request: Omit<BorrowRequest, 'id' | 'createdAt' | 'status'>) => {
    const newRequest: BorrowRequest = {
      ...request,
      id: `req-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };
    setBorrowRequests(prev => [newRequest, ...prev]);
    
    // Add notification for user
    addNotificationRef.current(request.userId, `Request submitted for ${request.equipmentName}`, 'info');
    
    // Notify all admins about new request
    const storedUsers = localStorage.getItem('gym_users');
    if (storedUsers) {
      const users = JSON.parse(storedUsers);
      users.filter((u: User) => u.role === 'admin').forEach((admin: User) => {
        addNotificationRef.current(admin.id, `New borrow request from ${request.userName} for ${request.equipmentName}`, 'info');
      });
    }
  }, []);

  const updateRequestStatus = useCallback((id: string, status: RequestStatus) => {
    setBorrowRequests(prev => prev.map(request => {
      if (request.id === id) {
        const updated: BorrowRequest = { ...request, status };
        
        if (status === 'approved') {
          updated.approvedAt = new Date().toISOString();
          addNotificationRef.current(request.userId, `Your request for ${request.equipmentName} has been approved!`, 'success');
        } else if (status === 'rejected') {
          addNotificationRef.current(request.userId, `Your request for ${request.equipmentName} was rejected`, 'error');
        } else if (status === 'returned') {
          updated.returnedAt = new Date().toISOString();
          addNotificationRef.current(request.userId, `${request.equipmentName} has been marked as returned. Thank you!`, 'success');
        }
        
        return updated;
      }
      return request;
    }));

    // Recalculate availability after status change
    const request = borrowRequests.find(r => r.id === id);
    if (request) {
      setTimeout(() => recalculateAvailable(request.equipmentId), 0);
    }
  }, [borrowRequests, recalculateAvailable]);

  const getUserRequests = useCallback((userId: string) => {
    return borrowRequests.filter(r => r.userId === userId).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [borrowRequests]);

  const getOverdueRequests = useCallback(() => {
    const today = new Date();
    return borrowRequests.filter(r => 
      r.status === 'approved' && new Date(r.returnDate) < today
    );
  }, [borrowRequests]);

  const markNotificationAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  }, []);

  const markAllNotificationsAsRead = useCallback((userId: string) => {
    setNotifications(prev => prev.map(n => 
      n.userId === userId ? { ...n, read: true } : n
    ));
  }, []);

  const getUnreadCount = useCallback((userId: string) => {
    return notifications.filter(n => n.userId === userId && !n.read).length;
  }, [notifications]);

  const getUserNotifications = useCallback((userId: string) => {
    return notifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notifications]);

  // Stats functions
  const getMostBorrowed = useCallback((limit: number = 5) => {
    const borrowCounts = new Map<string, number>();
    
    borrowRequests
      .filter(r => r.status === 'approved' || r.status === 'returned')
      .forEach(r => {
        borrowCounts.set(r.equipmentId, (borrowCounts.get(r.equipmentId) || 0) + r.quantity);
      });

    const sorted = Array.from(borrowCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);

    return sorted.map(([equipmentId, count]) => ({
      equipment: equipment.find(e => e.id === equipmentId)!,
      borrowCount: count
    })).filter(item => item.equipment);
  }, [borrowRequests, equipment]);

  const getAvailableCount = useCallback((equipmentId: string) => {
    const item = equipment.find(e => e.id === equipmentId);
    if (!item) return 0;
    
    const approvedCount = borrowRequests.filter(
      r => r.equipmentId === equipmentId && r.status === 'approved'
    ).reduce((sum, r) => sum + r.quantity, 0);
    
    return Math.max(0, item.quantity - approvedCount);
  }, [equipment, borrowRequests]);

  return (
    <DataContext.Provider value={{
      equipment,
      addEquipment,
      updateEquipment,
      deleteEquipment,
      getCategories,
      borrowRequests,
      addBorrowRequest,
      updateRequestStatus,
      getUserRequests,
      getOverdueRequests,
      notifications,
      addNotification,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      getUnreadCount,
      getUserNotifications,
      getMostBorrowed,
      getAvailableCount
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
