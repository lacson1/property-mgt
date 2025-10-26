import React, { createContext, useState, useContext, ReactNode } from 'react';
import { CheckCircleIcon, XCircleIcon, InfoCircleIcon, XIcon } from './Icons';

type NotificationType = 'success' | 'error' | 'info';

interface NotificationMessage {
  id: number;
  message: string;
  type: NotificationType;
}

interface NotificationContextType {
  addNotification: (message: string, type?: NotificationType) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

const iconMap: Record<NotificationType, React.FC<React.SVGProps<SVGSVGElement>>> = {
    success: CheckCircleIcon,
    error: XCircleIcon,
    info: InfoCircleIcon,
};

const colorMap: Record<NotificationType, { bg: string, text: string, icon: string }> = {
    success: { bg: 'bg-green-50 dark:bg-slate-700', text: 'text-green-800 dark:text-green-200', icon: 'text-green-500 dark:text-green-400' },
    error: { bg: 'bg-red-50 dark:bg-slate-700', text: 'text-red-800 dark:text-red-200', icon: 'text-red-500 dark:text-red-400' },
    info: { bg: 'bg-sky-50 dark:bg-slate-700', text: 'text-sky-800 dark:text-sky-200', icon: 'text-sky-500 dark:text-sky-400' },
};

const Notification: React.FC<{ notification: NotificationMessage; onDismiss: (id: number) => void }> = ({ notification, onDismiss }) => {
    const Icon = iconMap[notification.type];
    const colors = colorMap[notification.type];

    return (
        <div className={`w-full max-w-sm rounded-lg shadow-lg pointer-events-auto ring-1 ring-black dark:ring-slate-600 ring-opacity-5 overflow-hidden ${colors.bg}`}>
            <div className="p-4">
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        <Icon className={`h-6 w-6 ${colors.icon}`} aria-hidden="true" />
                    </div>
                    <div className="ml-3 w-0 flex-1 pt-0.5">
                        <p className={`text-sm font-medium ${colors.text}`}>{notification.message}</p>
                    </div>
                    <div className="ml-4 flex-shrink-0 flex">
                        <button onClick={() => onDismiss(notification.id)} className="inline-flex rounded-md text-slate-400 hover:text-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500">
                            <span className="sr-only">Close</span>
                            <XIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);

  const addNotification = (message: string, type: NotificationType = 'error') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    const timer = setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
    return () => clearTimeout(timer);
  };
  
  const dismissNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ addNotification }}>
      {children}
      <div aria-live="assertive" className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:p-6 sm:items-start z-50">
          <div className="w-full flex flex-col items-center space-y-4 sm:items-end">
             {notifications.map(n => (
                <Notification key={n.id} notification={n} onDismiss={dismissNotification} />
             ))}
          </div>
      </div>
    </NotificationContext.Provider>
  );
};