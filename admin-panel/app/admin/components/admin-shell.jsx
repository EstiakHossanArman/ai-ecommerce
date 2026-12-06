"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  Boxes,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Package,
  PanelLeft,
  Settings,
  ShoppingCart,
  Tag,
  TicketPercent,
  UserRound,
  X,
} from "lucide-react";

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
  ["Settings", "/settings", Settings],
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const toggleRef = useRef(null);
  const closeRef = useRef(null);
  const active = pathname === "/" || pathname === "/admin" ? "/dashboard" : pathname;
  const current = navigation.find(([, href]) => active === href || active.startsWith(`${href}/`));
  const title = current?.[0] ?? "Workspace";

  useEffect(() => {
    setCollapsed(localStorage.getItem("admin-sidebar") === "collapsed");
    const mobile = window.matchMedia("(max-width: 700px)");
    const closeOnDesktop = (event) => {
      if (!event.matches) setOpen(false);
    };
    mobile.addEventListener("change", closeOnDesktop);
    return () => mobile.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  function closeNavigation(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }

  function toggleNavigation() {
    if (window.matchMedia("(max-width: 700px)").matches) {
      setOpen(true);
      return;
    }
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
    <div
      className={`adm-root adm-workspace ${collapsed ? "is-collapsed" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) closeNavigation(true);
      }}
    >
        <a className="adm-skip" href="#admin-main">Skip to content</a>
        <button
          className={`adm-nav-backdrop ${open ? "show" : ""}`}
          type="button"
          onClick={() => closeNavigation(true)}
          aria-label="Close navigation"
          tabIndex={-1}
        />
        <aside id="admin-sidebar" className={`adm-sidebar ${open ? "open" : ""}`}>
          <div className="adm-sidebar-heading">
            <Link className="adm-sidebar-brand" href="/dashboard" aria-label="ShopMart dashboard" onClick={() => closeNavigation()}>
              <span className="adm-brand-icon"><Package size={18} /></span>
              <span className="adm-nav-label">ShopMart</span>
            </Link>
            <button ref={closeRef} className="adm-sidebar-close adm-icon-btn" type="button" aria-label="Close navigation" onClick={() => closeNavigation(true)}>
              <X size={18} />
            </button>
          </div>
          <div className="adm-sidebar-title">Workspace</div>
          <nav aria-label="Admin navigation">
            {navigation.map(([label, href, Icon]) => (
              <Link
                key={href}
                href={href}
                className={current?.[1] === href ? "active" : ""}
                aria-current={current?.[1] === href ? "page" : undefined}
                aria-label={label}
                title={collapsed ? label : undefined}
                onClick={() => closeNavigation()}
              >
                <Icon size={17} aria-hidden="true" />
                <span className="adm-nav-label">{label}</span>
              </Link>
            ))}
          </nav>
        </aside>
        <div className="adm-workspace-body">
          <header className="adm-header">
            <button ref={toggleRef} className="adm-icon-btn" type="button" onClick={toggleNavigation} aria-label="Toggle navigation" aria-controls="admin-sidebar">
              <PanelLeft size={18} />
            </button>
            <nav className="adm-breadcrumb" aria-label="Breadcrumb">
              <Link href="/dashboard">Admin</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">{title}</span>
            </nav>
            <details className="adm-profile" onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}>
              <summary className="adm-avatar" aria-label="Admin account menu">A</summary>
              <div className="adm-profile-menu">
                <span>Admin account</span>
                <button type="button" onClick={signOut}><LogOut size={16} /> Sign out</button>
              </div>
            </details>
          </header>
          <main id="admin-main" className="adm-content" tabIndex={-1} inert={open}>{children}</main>
          <footer className="adm-footer">ShopMart · Admin Panel</footer>
        </div>
    </div>
  );
}
