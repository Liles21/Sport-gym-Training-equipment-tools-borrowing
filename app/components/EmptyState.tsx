'use client';

import { Package, Search, FileX, Inbox, ClipboardList } from 'lucide-react';
import Link from 'next/link';

interface EmptyStateProps {
  type: 'equipment' | 'requests' | 'search' | 'history' | 'notifications';
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

const configs = {
  equipment: {
    icon: Package,
    defaultTitle: 'No equipment found',
    defaultDesc: 'Start by adding some equipment to your inventory.',
    color: 'text-purple-500',
    bgColor: 'bg-purple-50'
  },
  requests: {
    icon: ClipboardList,
    defaultTitle: 'No requests yet',
    defaultDesc: 'When users request equipment, they will appear here.',
    color: 'text-purple-500',
    bgColor: 'bg-purple-50'
  },
  search: {
    icon: Search,
    defaultTitle: 'No results found',
    defaultDesc: 'Try adjusting your search or filters to find what you are looking for.',
    color: 'text-gray-500',
    bgColor: 'bg-gray-50'
  },
  history: {
    icon: FileX,
    defaultTitle: 'No history yet',
    defaultDesc: 'Transaction history will appear here once there are completed borrow requests.',
    color: 'text-orange-500',
    bgColor: 'bg-orange-50'
  },
  notifications: {
    icon: Inbox,
    defaultTitle: 'No notifications',
    defaultDesc: 'You are all caught up! Check back later for updates.',
    color: 'text-green-500',
    bgColor: 'bg-green-50'
  }
};

export function EmptyState({
  type,
  title,
  description,
  actionLabel,
  actionHref
}: EmptyStateProps) {
  const config = configs[type];
  const Icon = config.icon;

  return (
    <div className="text-center py-16 px-4">
      <div className={`w-20 h-20 ${config.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-6`}>
        <Icon className={`w-10 h-10 ${config.color}`} />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {title || config.defaultTitle}
      </h3>
      <p className="text-gray-500 max-w-sm mx-auto mb-6">
        {description || config.defaultDesc}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-2 bg-purple-600 text-white px-5 py-2.5 rounded-lg hover:bg-purple-700 transition-colors font-medium"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
