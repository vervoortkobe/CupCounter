"use client"

import * as React from "react"
import Link from "next/link"
import { Plus, X, Loader2, Trash2, Edit, Archive, Pencil, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { cn } from "@/lib/utils"

const NavBar = () => {
  const [isCreating, setIsCreating] = useState(false)
  const [status, setStatus] = useState("active")

  return (
    <nav
      className={cn(
        "fixed left-0 right-0 z-50 bg-background/90 backdrop-blur border-b border-border",
        "sm:bottom-0 md:top-0"
      )}
      style={{ height: "64px" }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-full">
        {/* Left side - title */}
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-foreground">CupCounter</span>
        </div>

        {/* Right side - buttons */}
        <div className="flex items-center gap-3">
          {/* Status filters */}
          <button
            onClick={() => setStatus("active")}
            className="px-3 py-1 rounded-md text-sm font-medium transition-colors"
          >
            Actief
          </button>
          <button
            onClick={() => setStatus("completed")}
            className="px-3 py-1 rounded-md text-sm font-medium transition-colors"
          >
            Afgerond
          </button>
        </div>
      </div>
    </nav>
  )
}

export { NavBar }