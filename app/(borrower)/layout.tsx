'use client';

import { Sidebar } from '../components/Sidebar';
import { NotificationBell } from '../components/NotificationBell';
import { ProfileDropdown } from '../components/ProfileDropdown';
import { ProtectedRoute } from '../components/ProtectedRoute';

export default function BorrowerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['borrower']}>
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-screen lg:ml-0">
          {/* Top Navigation */}
          <header className="bg-white border-b border-gray-200 sticky top-0 z-30 flex-shrink-0">
            <div className="flex items-center justify-between h-16 px-4 lg:px-8">
              <h1 className="text-xl font-semibold text-gray-900 ml-12 lg:ml-0">Borrower Portal</h1>
              <div className="flex items-center gap-4">
                <NotificationBell />
                <ProfileDropdown />
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 pt-16 p-4 lg:p-8 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
