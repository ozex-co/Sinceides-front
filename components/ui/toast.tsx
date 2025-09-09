"use client"

import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface ToastProps {
  id: string
  type: "success" | "error" | "warning" | "info"
  title: string
  message: string
  onClose: () => void
  action?: {
    label: string
    onClick: () => void
  }
}

export function Toast({ id, type, title, message, onClose, action }: ToastProps) {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onClose()
    }, 5000)

    return () => clearTimeout(timer)
  }, [onClose])

  const typeStyles = {
    success: "border-green-200 bg-green-50 text-green-800",
    error: "border-red-200 bg-red-50 text-red-800",
    warning: "border-yellow-200 bg-yellow-50 text-yellow-800",
    info: "border-blue-200 bg-blue-50 text-blue-800",
  }

  return (
    <div className={cn("relative flex w-full items-start gap-3 rounded-lg border p-4 shadow-lg", typeStyles[type])}>
      <div className="flex-1 space-y-1">
        <h4 className="font-medium">{title}</h4>
        <p className="text-sm opacity-90">{message}</p>
        {action && (
          <Button variant="outline" size="sm" onClick={action.onClick} className="mt-2 bg-transparent">
            {action.label}
          </Button>
        )}
      </div>
      <Button variant="ghost" size="sm" onClick={onClose} className="h-6 w-6 p-0 opacity-70 hover:opacity-100">
        <X className="h-4 w-4" />
      </Button>
    </div>
  )
}
