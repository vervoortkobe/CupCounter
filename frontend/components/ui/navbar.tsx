"use client"

import Link from "next/link"
import { Archive, ClipboardList, CupSoda } from "lucide-react"
import { cn } from "@/lib/utils"

export type NavActive = "active" | "completed" | "cup-types"

const items = [
  {
    key: "active" as NavActive,
    label: "Projecten",
    href: "/projects",
    icon: ClipboardList,
  },
  {
    key: "completed" as NavActive,
    label: "Historiek",
    href: "/history",
    icon: Archive,
  },
  {
    key: "cup-types" as NavActive,
    label: "Bekertypes",
    href: "/cup-types",
    icon: CupSoda,
  },
]

export function NavBar({ active }: { active: NavActive }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 md:bottom-auto md:top-0 md:border-t-0 md:border-b">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-2 pb-[env(safe-area-inset-bottom)] md:px-4 md:pb-0">
        <Link
          href="/projects"
          className="hidden shrink-0 px-3 text-2xl font-extrabold tracking-tight md:block"
          aria-label="CupCounter home"
        >
          <span style={{ color: "#7EB346" }}>Cup</span>
          <span className="text-neutral-900">Counter</span>
        </Link>
        <div className="grid w-full flex-1 grid-cols-3 gap-1 md:flex md:w-auto md:items-center md:justify-end md:gap-2">
          {items.map((item) => {
            const isActive = active === item.key
            const Icon = item.icon
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-md px-2 py-2 text-[11px] font-medium transition-colors md:flex-row md:gap-2 md:px-3 md:py-2 md:text-sm",
                  isActive
                    ? "bg-neutral-100 text-[#7EB346] font-semibold"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
                )}
              >
                <span
                  className={cn(
                    "flex h-6 items-center justify-center rounded-full px-3 md:hidden",
                    isActive && "bg-[#7EB346]/15",
                  )}
                >
                  <Icon
                    className="h-5 w-5"
                    style={isActive ? { color: "#7EB346" } : undefined}
                  />
                </span>
                <Icon
                  className="hidden h-4 w-4 md:block"
                  style={isActive ? { color: "#7EB346" } : undefined}
                />
                {item.label}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
