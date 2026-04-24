# GymBorrow - Sports Equipment Borrowing System

A full-stack web application for managing sports gym equipment and tools borrowing, designed for gyms, schools, or sports centers.

## Features

### User Roles & Authentication
- **Admin** - Full system management capabilities
- **Borrower** - Can browse and borrow equipment
- JWT-based mock authentication with localStorage persistence
- Protected routes based on user role

### Demo Accounts
- **Admin**: `admin@gym.com` / `admin123`
- **Borrower**: `borrower@gym.com` / `borrower123`

### Core Features

#### 1. Equipment Management (Admin Only)
- CRUD operations for equipment
- Smart category system with existing categories + new category creation
- Search and filter by category
- Image URL support with visual cards

#### 2. Borrowing System
- Browse available equipment with filters
- Request to borrow with quantity selection, borrow date, and return date
- Track request status (Pending/Approved/Rejected/Returned)
- Automatic availability tracking

#### 3. Approval Workflow
- Status Flow: Pending → Approved/Rejected → Returned
- Admin approval/rejection with automatic notifications
- Mark items as returned to restore availability

#### 4. Smart Tracking & Analytics
- Most borrowed equipment ranking (Top 5)
- Per-user borrowing history with timeline
- Dashboard statistics for both roles

#### 5. Overdue Alert System
- Automatic detection of overdue items
- Visual alerts on dashboard
- Highlighted overdue items in admin view

#### 6. Notification System
- Real-time notifications for all actions
- Bell icon with unread count badge
- Mark as read functionality

#### 7. Profile Management
- Edit profile information (name, email)
- Change password with validation
- Role-based access control

#### 8. History & Reporting
- Complete transaction history for admin
- Personal borrowing timeline for borrowers
- CSV export functionality for admin

## Tech Stack

- **Framework**: Next.js 16.2.4 with React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Storage**: LocalStorage (mock database)
- **State Management**: React Context (AuthContext, DataContext)

## Page Structure

### Public Routes
- `/login` - Login page
- `/register` - Registration page

### Admin Routes
- `/admin/dashboard` - Admin dashboard with stats and alerts
- `/admin/equipment` - Equipment management (CRUD)
- `/admin/borrow` - Manage borrow requests
- `/admin/history` - Complete transaction history

### Borrower Routes
- `/dashboard` - Borrower dashboard
- `/equipment` - Browse and request equipment
- `/borrow` - View personal borrow requests
- `/history` - Personal borrowing history

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You'll be redirected to the login page.

### Build

```bash
npm run build
```

The build output will be in the `dist` folder (configured for static export).

## Demo Data

The application comes pre-loaded with 5 demo equipment items:
- Basketball (Balls) - 10 quantity
- Tennis Racket (Rackets) - 8 quantity
- Dumbbell Set 5kg (Weights) - 15 quantity
- Yoga Mat (Mats) - 20 quantity
- Football (Balls) - 12 quantity

## Key Business Logic

- **Equipment Availability**: Available = Total Quantity - Sum(Approved Borrows)
- **Date Validation**: Borrow date >= today, Return date > borrow date
- **Overdue Check**: Current date > return date
- **Status Management**: Only pending requests can be approved/rejected, only approved requests can be marked returned

## Data Storage

All data is stored in browser LocalStorage:
- `gym_users` - User accounts
- `gym_current_user` - Logged-in user session
- `gym_equipment` - Equipment inventory
- `gym_borrow_requests` - All borrow requests
- `gym_notifications` - User notifications

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Lucide Icons](https://lucide.dev)
