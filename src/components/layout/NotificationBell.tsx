"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";

interface Notif {
  id: string;
  type: string;
  message: string;
  read: boolean;
  referenceId: string | null;
  createdAt: string;
}

export function NotificationBell() {
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [open, setOpen] = useState(false);

  const fetchNotifs = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) setNotifs(await res.json());
    } catch (e) {}
  };

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifs.filter(n => !n.read).length;

  const handleOpenChange = async (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && unreadCount > 0) {
      await fetch("/api/notifications/mark-read", { method: "POST" });
      setNotifs(prev => prev.map(n => ({ ...n, read: true })));
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger className="relative flex h-10 w-10 items-center justify-center rounded-md hover:bg-muted transition-colors group outline-none">
        <Bell className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 animate-pulse" />
        )}
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 mr-4" align="end">
        <div className="p-3 border-b border-border font-semibold flex items-center justify-between bg-muted/30">
          Notifications
          {unreadCount > 0 && <Badge variant="secondary" className="text-xs">{unreadCount} New</Badge>}
        </div>
        <ScrollArea className="h-80">
          {notifs.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              You're all caught up!
            </div>
          ) : (
            <div className="flex flex-col">
              {notifs.map(n => (
                <div key={n.id} className={`p-3 border-b border-border/50 text-sm ${n.read ? "opacity-70" : "bg-primary/5"}`}>
                  <p>{n.message}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
