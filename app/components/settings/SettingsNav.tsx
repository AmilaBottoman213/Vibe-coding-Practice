"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  User, Shield, Moon, Bell, Layout, Cpu, CreditCard, Terminal 
} from "lucide-react";

const settingsLinks = [
  { name: "Account", href: "/settings/account", icon: User },
  { name: "Security", href: "/settings/security", icon: Shield },
  { name: "Appearance", href: "/settings/appearance", icon: Moon },
  { name: "Notifications", href: "/settings/notifications", icon: Bell },
  { name: "Workspace", href: "/settings/workspace", icon: Layout },
  { name: "AI & Tuning", href: "/settings/ai", icon: Cpu },
  { name: "Billing", href: "/settings/billing", icon: CreditCard },
  { name: "Developer SDK", href: "/settings/developer", icon: Terminal },
];

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col space-y-1.5 select-none">
      {settingsLinks.map((link) => {
        const Icon = link.icon;
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.name}
            href={link.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-bold transition-all duration-200",
              isActive
                ? "bg-white/10 text-white shadow-inner border border-white/5"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-cyan-400" : "text-gray-500")} />
            <span>{link.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
