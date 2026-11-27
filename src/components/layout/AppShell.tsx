"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutGrid, ListChecks, PlusCircle, TrendingUp } from "lucide-react";
import { KineticMotionField } from "@/components/ui/KineticMotionField";
import { NatureAmbientDecor } from "@/components/ui/NatureAmbientDecor";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutGrid;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/orders/new", label: "New Order", icon: PlusCircle },
  { href: "/production", label: "Production", icon: ListChecks },
  { href: "/sales", label: "Sales", icon: TrendingUp },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[#FAF8F5]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-white md:flex md:flex-col">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-amber-300/70 bg-white p-0.5 shadow-xs">
            <Image
              src="/logo.png"
              alt="Kovai Customizes"
              fill
              sizes="44px"
              className="object-contain"
              priority
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold tracking-tight text-ink truncate">
              Kovai Customizes
            </p>
            <p className="text-[11px] font-medium text-ink-muted">Workshop Desk</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? "bg-brand/20 text-brand-dark shadow-2xs"
                    : "text-ink-muted hover:bg-paper hover:text-ink"
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${active ? "text-amber-600" : "text-ink-muted"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile header */}
      <header className="flex items-center gap-3 border-b border-border bg-white px-4 py-3 md:hidden">
        <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-amber-300/70 bg-white p-0.5 shadow-xs">
          <Image
            src="/logo.png"
            alt="Kovai Customizes"
            fill
            sizes="36px"
            className="object-contain"
            priority
          />
        </div>
        <div>
          <p className="font-display text-sm font-bold tracking-tight text-ink">Kovai Customizes</p>
          <p className="text-[11px] text-ink-muted">Workshop Desk</p>
        </div>
      </header>

      {/* Main page content */}
      <main className="flex-1 pb-24 md:pb-16">{children}</main>

      {/* Colorful Breathing Trees, Flowers, and Ambient Petals */}
      <NatureAmbientDecor />

      {/* Kinetic Motion Track with hopping cars & toy characters */}
      <KineticMotionField />

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-20 flex border-t border-border bg-white/95 backdrop-blur-md md:hidden">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-1 flex-col items-center gap-1 py-2 text-xs font-semibold ${
                active ? "text-amber-600" : "text-ink-muted"
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
