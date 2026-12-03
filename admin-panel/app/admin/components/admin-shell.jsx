"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const navigation = [
  ["Dashboard", "/dashboard"],
  ["Products", "/products"],
  ["Categories", "/categories"],
  ["Inventory", "/inventory"],
  ["Orders", "/orders"],
  ["Customers", "/customers"],
  ["Coupons", "/coupons"],
  ["Payments", "/payments"],
  ["Reports", "/reports"],
  ["Settings", "/settings"],
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const active = pathname === "/" ? "/dashboard" : pathname;
  async function signOut() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (response.ok) {
      router.replace("/login");
      router.refresh();
    }
  }
  return (
    <div className="adm-root">
      <header className="adm-header">
        <button
          className="adm-menu-toggle"
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
        >
          ☰
        </button>
        <Link className="adm-brand" href="/dashboard">
          ShopMart <span>/ Admin Panel</span>
        </Link>
        <span className="adm-header-label">Admin workspace</span>
        <b className="adm-avatar" aria-label="Admin account">
          A
        </b>
      </header>
      <div className="adm-layout">
        <button
          className={`adm-nav-backdrop ${open ? "show" : ""}`}
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
        <aside className={`adm-sidebar ${open ? "open" : ""}`}>
          <div className="adm-sidebar-title">Workspace</div>
          <nav aria-label="Admin navigation">
            {navigation.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className={
                  active === href ||
                  (href !== "/dashboard" && active.startsWith(`${href}/`))
                    ? "active"
                    : ""
                }
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
          </nav>
          <button className="adm-signout" type="button" onClick={signOut}>
            Sign out
          </button>
        </aside>
        <main className="adm-content">{children}</main>
      </div>
      <footer className="adm-footer">ShopMart · Admin Panel</footer>
    </div>
  );
}
