export type UserRole = 'admin' | 'borrower';

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
}

export interface Equipment {
  id: string;
  name: string;
  category: string;
  quantity: number;
  available: number;
  image: string;
  description: string;
}

export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'returned';

export interface BorrowRequest {
  id: string;
  equipmentId: string;
  userId: string;
  userName: string;
  equipmentName: string;
  equipmentImage: string;
  borrowDate: string;
  returnDate: string;
  status: RequestStatus;
  quantity: number;
  createdAt: string;
  approvedAt?: string;
  returnedAt?: string;
}

export type NotificationType = 'info' | 'warning' | 'success' | 'error';

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalEquipment: number;
  currentlyBorrowed: number;
  available: number;
  pendingRequests: number;
}

export interface BorrowerStats {
  pendingRequests: number;
  activeBorrows: number;
  returned: number;
  rejected: number;
}

export interface MostBorrowedItem {
  equipment: Equipment;
  borrowCount: number;
  rank: number;
}

export interface OverdueItem {
  request: BorrowRequest;
  daysOverdue: number;
}
