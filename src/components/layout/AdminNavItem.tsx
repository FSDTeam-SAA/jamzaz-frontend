import { BarChart3, Home, LayoutGrid, type LucideIcon } from "lucide-react"

export interface AdminNavItem {
  label: string
  href: string
  icon: LucideIcon
}

// Labels and icons follow the admin dashboard design.
export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: "Overview", href: "/admin/dashboard", icon: Home },
  { label: "User Management", href: "/admin/users", icon: LayoutGrid },
  { label: "Product Management", href: "/admin/products", icon: LayoutGrid },
  { label: "Subscription", href: "/admin/subscription", icon: BarChart3 },
  { label: "Profile", href: "/admin/profile", icon: BarChart3 },
]

/** Admin pages whose table reacts to the header's search box (?search=). */
export const ADMIN_SEARCHABLE_PATHS = ["/admin/users", "/admin/products", "/admin/subscription"]
