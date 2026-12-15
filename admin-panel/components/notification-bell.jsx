"use client";
import Link from "next/link";
import { Bell, Boxes, CheckCheck, CreditCard, RotateCcw, ShoppingCart, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NOTIFICATION_TYPES, useNotifications } from "@/hooks/use-notifications";
import { cn } from "@/lib/utils";

const icons = { orders: ShoppingCart, payments: CreditCard, returns: RotateCcw, stock: Boxes };

function ago(value) {
  if (!value) return "";
  const minutes = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.round(minutes / 60)}h ago`;
  return `${Math.round(minutes / 1440)}d ago`;
}

export default function NotificationBell() {
  const { items, unread, prefs, setPref, markRead, markAllRead } = useNotifications();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications, ${unread.length} unread`}>
          <Bell />
          {unread.length > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-white">
              {unread.length > 9 ? "9+" : unread.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[360px] p-0">
        <Tabs defaultValue="inbox">
          <div className="flex items-center justify-between border-b px-3 py-2">
            <TabsList className="h-8">
              <TabsTrigger value="inbox" className="text-xs">Inbox{unread.length ? ` (${unread.length})` : ""}</TabsTrigger>
              <TabsTrigger value="settings" className="text-xs"><SlidersHorizontal className="size-3" /> Options</TabsTrigger>
            </TabsList>
            <Button asChild variant="ghost" size="sm" className="h-8 text-xs"><Link href="/notifications">View all</Link></Button>
            <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={markAllRead} disabled={!unread.length}><CheckCheck /> Mark all read</Button>
          </div>
          <TabsContent value="inbox" className="m-0">
            <ScrollArea className="h-80">
              {items.length === 0 ? (
                <p className="p-8 text-center text-sm text-muted-foreground">You&apos;re all caught up.</p>
              ) : (
                <ul className="divide-y">
                  {items.slice(0, 30).map((n) => {
                    const Icon = icons[n.type] ?? Bell;
                    const isRead = n.read || n.resolved;
                    return (
                      <li key={n.id}>
                        <Link href={n.href} onClick={() => markRead(n.id)} className={cn("flex gap-3 px-4 py-3 hover:bg-accent", !isRead && "bg-accent/40")}>
                          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary"><Icon className="size-4" /></span>
                          <span className="min-w-0 flex-1">
                            <span className={cn("block truncate text-sm", !isRead && "font-semibold")}>{n.title}</span>
                            <span className="block truncate text-xs text-muted-foreground">{n.body}</span>
                          </span>
                          <span className="flex flex-col items-end gap-1">
                            <span className="text-[11px] text-muted-foreground">{ago(n.at)}</span>
                            {!isRead && <span className="size-2 rounded-full bg-destructive" />}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </ScrollArea>
          </TabsContent>
          <TabsContent value="settings" className="m-0 space-y-3 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Notify me about</p>
            {NOTIFICATION_TYPES.map(([key, label]) => (
              <div key={key} className="flex items-center justify-between"><Label htmlFor={`n-${key}`} className="font-normal">{label}</Label><Switch id={`n-${key}`} checked={prefs[key]} onCheckedChange={(v) => setPref(key, v)} /></div>
            ))}
            <p className="pt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Alerts</p>
            <div className="flex items-center justify-between"><Label htmlFor="n-toast" className="font-normal">In-app pop-ups</Label><Switch id="n-toast" checked={prefs.toast} onCheckedChange={(v) => setPref("toast", v)} /></div>
            <div className="flex items-center justify-between"><Label htmlFor="n-desktop" className="font-normal">Desktop notifications</Label><Switch id="n-desktop" checked={prefs.desktop} onCheckedChange={(v) => setPref("desktop", v)} /></div>
            <p className="text-xs text-muted-foreground">Checked every 30 seconds. Email alerts go to ADMIN_NOTIFY_EMAIL if configured.</p>
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
