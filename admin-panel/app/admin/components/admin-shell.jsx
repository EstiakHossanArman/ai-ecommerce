"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, BarChart3, Bell, Boxes, MessageSquare, ChevronRight, CreditCard, LayoutDashboard, LogOut, Menu, Package, PanelLeft, Settings, ShoppingCart, Tag, TicketPercent, UserRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import NotificationBell from "@/components/notification-bell";
import { cn } from "@/lib/utils";

const navigation = [
  ["Dashboard", "/dashboard", LayoutDashboard],
  ["Products", "/products", Package],
  ["Categories", "/categories", Tag],
  ["Inventory", "/inventory", Boxes],
  ["Orders", "/orders", ShoppingCart],
  ["Customers", "/customers", UserRound],
  ["Coupons", "/coupons", TicketPercent],
  ["Payments", "/payments", CreditCard],
  ["Reports", "/reports", BarChart3],
  ["Reviews", "/reviews", MessageSquare],
  ["Notifications", "/notifications", Bell],
  ["Activity", "/activity", Activity],
  ["Settings", "/settings", Settings],
];

function NavLinks({ current, collapsed, onNavigate }) {
  return (
    <nav aria-label="Admin navigation" className="flex flex-col gap-1 p-3">
      {navigation.map(([label, href, Icon]) => {
        const active = current?.[1] === href;
        return (
          <Link
            key={href}
            href={href}
            title={collapsed ? label : undefined}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
              active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>{label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand({ collapsed }) {
  return (
    <Link href="/dashboard" className="flex h-16 items-center gap-2 border-b px-4 font-bold" aria-label="ShopMart dashboard">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#c86542] text-white"><Package className="size-4" /></span>
      {!collapsed && <span className="text-lg tracking-tight">ShopMart</span>}
    </Link>
  );
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const active = pathname === "/" || pathname === "/admin" ? "/dashboard" : pathname;
  const current = navigation.find(([, href]) => active === href || active.startsWith(`${href}/`));

  useEffect(() => {
    setCollapsed(localStorage.getItem("admin-sidebar") === "collapsed");
  }, []);

  function toggleCollapsed() {
    localStorage.setItem("admin-sidebar", collapsed ? "expanded" : "collapsed");
    setCollapsed(!collapsed);
  }
  async function signOut() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (response.ok) {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen bg-secondary/40">
      <a className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-background focus:p-2" href="#admin-main">Skip to content</a>
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden border-r bg-background transition-[width] md:block", collapsed ? "w-[68px]" : "w-60")}>
        <Brand collapsed={collapsed} />
        <NavLinks current={current} collapsed={collapsed} />
      </aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="sr-only"><SheetTitle>Navigation</SheetTitle><SheetDescription>Admin sections</SheetDescription></SheetHeader>
          <Brand />
          <NavLinks current={current} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className={cn("flex min-h-screen flex-col transition-[padding]", collapsed ? "md:pl-[68px]" : "md:pl-60")}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu /></Button>
          <Button variant="ghost" size="icon" className="hidden md:inline-flex" onClick={toggleCollapsed} aria-label="Toggle sidebar"><PanelLeft /></Button>
          <nav className="flex items-center gap-1 text-sm text-muted-foreground" aria-label="Breadcrumb">
            <Link href="/dashboard" className="hover:text-foreground">Admin</Link>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span className="font-medium text-foreground" aria-current="page">{current?.[0] ?? "Workspace"}</span>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full" aria-label="Admin account menu">
                  <Avatar className="size-8"><AvatarFallback>A</AvatarFallback></Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Admin account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut}><LogOut /> Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main id="admin-main" tabIndex={-1} className="flex-1 p-4 md:p-8">{children}</main>
        <footer className="border-t px-8 py-4 text-sm text-muted-foreground">ShopMart · Admin Panel</footer>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
