"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, Boxes, CheckCheck, CreditCard, RefreshCw, RotateCcw, ShoppingCart } from "lucide-react";
import AdminShell from "../admin/components/admin-shell";
import PageHead from "../admin/components/page-head";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NOTIFICATION_TYPES, useNotifications } from "@/hooks/use-notifications";
import { cn } from "@/lib/utils";

const icons = { orders: ShoppingCart, payments: CreditCard, returns: RotateCcw, stock: Boxes };

export default function NotificationsPage() {
  const { items, unread, markRead, markAllRead, refresh } = useNotifications();
  const [type, setType] = useState("all");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const list = items.filter((n) => (type === "all" || n.type === type) && (!onlyUnread || (!n.read && !n.resolved)));
  return (
    <AdminShell>
      <PageHead title="Notifications" description={`${unread.length} unread · ${items.length} in history`}>
        <Button variant={onlyUnread ? "default" : "outline"} onClick={() => setOnlyUnread((v) => !v)}>Unread only</Button>
        <Button variant="outline" onClick={refresh}><RefreshCw /> Refresh</Button>
        <Button variant="outline" onClick={markAllRead} disabled={!unread.length}><CheckCheck /> Mark all read</Button>
      </PageHead>
      <Tabs value={type} onValueChange={setType} className="mb-4">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          {NOTIFICATION_TYPES.map(([key, label]) => <TabsTrigger key={key} value={key}>{label}</TabsTrigger>)}
        </TabsList>
      </Tabs>
      <Card className="overflow-hidden p-0">
        {list.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground"><Bell className="size-8" /><p>No notifications here.</p></div>
        ) : (
          <ul className="divide-y">
            {list.map((n) => {
              const Icon = icons[n.type] ?? Bell;
              const isRead = n.read || n.resolved;
              return (
                <li key={n.id} className={cn("flex items-center gap-4 px-5 py-4", !isRead && "bg-accent/40")}>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary"><Icon className="size-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className={cn("truncate text-sm", !isRead && "font-semibold")}>{n.title}</p>
                    <p className="truncate text-sm text-muted-foreground">{n.body}{n.at ? ` · ${new Date(n.at).toLocaleString()}` : ""}</p>
                  </div>
                  {n.resolved && <Badge variant="outline" className="border-green-200 bg-green-50 text-green-700">Resolved</Badge>}
                  <Badge variant="outline" className="hidden capitalize sm:inline-flex">{n.type}</Badge>
                  {!n.read && !n.resolved && <Button variant="ghost" size="sm" onClick={() => markRead(n.id)}>Mark read</Button>}
                  <Button asChild variant="outline" size="sm"><Link href={n.href} onClick={() => markRead(n.id)}>View</Link></Button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </AdminShell>
  );
}
