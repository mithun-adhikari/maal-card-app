"use client"

import type React from "react"

import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface ActionSheetAction {
  label: string
  icon?: React.ReactNode
  onPress: () => void
  destructive?: boolean
}

interface ActionSheetProps {
  visible: boolean
  title: string
  actions: ActionSheetAction[]
  onClose: () => void
}

export function ActionSheet({ visible, title, actions, onClose }: ActionSheetProps) {
  if (!visible) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 slide-up safe-bottom">
        <div className="bg-card rounded-t-3xl border-t border-border max-w-lg mx-auto">
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-4 pb-3">
            <h3 className="text-lg font-semibold">{title}</h3>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-secondary transition-colors">
              <X size={20} className="text-muted-foreground" />
            </button>
          </div>

          {/* Actions */}
          <div className="px-4 pb-6 space-y-2">
            {actions.map((action, index) => (
              <button
                key={index}
                onClick={() => {
                  action.onPress()
                  onClose()
                }}
                className={cn(
                  "w-full flex items-center gap-3 p-4 rounded-xl transition-colors",
                  "touch-manipulation active:scale-98",
                  action.destructive
                    ? "bg-destructive/10 text-destructive hover:bg-destructive/20"
                    : "bg-secondary hover:bg-secondary/80",
                )}
              >
                {action.icon && (
                  <span className={action.destructive ? "text-destructive" : "text-muted-foreground"}>
                    {action.icon}
                  </span>
                )}
                <span className="font-medium">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
