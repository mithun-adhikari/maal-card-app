"use client"

import { Home, Users, Layers, BarChart3, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

export type TabType = "dashboard" | "players" | "track" | "analysis" | "settings"

interface BottomNavigationProps {
  activeTab: TabType
  onTabChange: (tab: TabType) => void
}

const tabs = [
  { id: "dashboard" as const, label: "Home", icon: Home },
  { id: "players" as const, label: "Players", icon: Users },
  { id: "track" as const, label: "Track", icon: Layers },
  { id: "analysis" as const, label: "Analysis", icon: BarChart3 },
  { id: "settings" as const, label: "Settings", icon: Settings },
]

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border safe-bottom">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-all duration-200",
                "active:scale-95 touch-manipulation",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <div className={cn("p-1.5 rounded-xl transition-all duration-200", isActive && "bg-primary/10")}>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} className="transition-all duration-200" />
              </div>
              <span className={cn("text-[10px] font-medium transition-all duration-200", isActive && "font-semibold")}>
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
