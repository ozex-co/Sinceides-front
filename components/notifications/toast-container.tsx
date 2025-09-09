"use client"

import { useNotifications } from "@/contexts/notification-context"
import { Toast } from "@/components/ui/toast"

export function ToastContainer() {
  const { notifications, removeNotification } = useNotifications()

  const recentNotifications = notifications
    .filter((n) => Date.now() - n.timestamp.getTime() < 10000) // Show for 10 seconds
    .slice(0, 3) // Max 3 toasts

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-96">
      {recentNotifications.map((notification) => (
        <Toast
          key={notification.id}
          id={notification.id}
          type={notification.type}
          title={notification.title}
          message={notification.message}
          onClose={() => removeNotification(notification.id)}
          action={notification.action}
        />
      ))}
    </div>
  )
}
