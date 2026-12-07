
import { type ReactNode } from 'react';

type NotificationCardProps = {
  icon: ReactNode;
  title: string;
  description: string;
  time: string;
  isUnread: boolean;
};

export function NotificationCard({ icon, title, description, time, isUnread }: NotificationCardProps) {
  return (
    <div className="flex items-start space-x-4 p-4">
      <div className="flex-shrink-0 text-gray-400 mt-1">{icon}</div>
      <div className="flex-grow">
        <p className={`text-sm ${isUnread ? 'font-bold text-gray-900 dark:text-white' : 'font-semibold text-gray-700 dark:text-gray-300'}`}>
          {title}
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
        <p className="text-xs text-blue-500 mt-1">{time}</p>
      </div>
      {isUnread && (
        <div className="flex-shrink-0 self-center">
          <div className="h-2.5 w-2.5 rounded-full bg-blue-500"></div>
        </div>
      )}
    </div>
  );
}
