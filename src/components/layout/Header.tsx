"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Search,
  Bell,
  Menu,
  X,
  Moon,
  Sun,
  ChevronDown,
  LogIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession, signOut } from "next-auth/react";
import { SearchBar } from "./SearchBar";

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { data: session, status } = useSession();

  // Persist dark mode
  useEffect(() => {
    const stored = localStorage.getItem("ph-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = stored ? stored === "dark" : prefersDark;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("ph-theme", next ? "dark" : "light");
  };

  const navLinks = [
    { href: "/", label: "Feed" },
    { href: "/categories", label: "Categories" },
    { href: "/chat", label: "AI Chat", badge: "Pro" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border glass">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2 mr-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand text-white text-sm font-black">
            P
          </div>
          <span className="hidden font-bold text-base tracking-tight sm:block text-gradient-brand">
            PetroHub
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                pathname === link.href
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
              {link.badge && (
                <Badge className="text-[10px] px-1.5 py-0 h-4 gradient-brand text-white border-0">
                  {link.badge}
                </Badge>
              )}
            </Link>
          ))}
        </nav>

        {/* Search bar (desktop) */}
        <div className="hidden md:flex flex-1 max-w-sm mx-4">
          <SearchBar />
        </div>

        {/* Right actions */}
        <div className="ml-auto flex items-center gap-1">
          {/* Mobile search toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-8 w-8"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Toggle search"
          >
            <Search className="h-4 w-4" />
          </Button>

          {/* Dark mode toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={toggleDark}
            aria-label="Toggle dark mode"
          >
            {dark ? (
              <Sun className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Moon className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>

          {/* Notifications */}
          {session?.user && <NotificationBell />}

          {/* Ask a Question CTA */}
          <Link href="/posts/new" className="hidden sm:block">
            <Button
              size="sm"
              className="gradient-brand text-white border-0 hover:opacity-90 transition-opacity text-xs h-8 px-3"
            >
              + Ask
            </Button>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1.5 h-8 px-2 rounded-full hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring">
              <Avatar className="h-6 w-6">
                <AvatarImage src={session?.user?.image || ""} />
                <AvatarFallback className="text-[10px] gradient-brand text-white">
                  {session?.user?.name?.[0]?.toUpperCase() || "?"}
                </AvatarFallback>
              </Avatar>
              <ChevronDown className="h-3 w-3 text-muted-foreground hidden sm:block" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {status === "authenticated" ? (
                <>
                  <Link href={`/profile/${session.user.id}`} className="flex w-full items-center">
                    <DropdownMenuItem className="w-full cursor-pointer">
                      Profile
                    </DropdownMenuItem>
                  </Link>
                  <Link href="/settings" className="flex w-full items-center">
                    <DropdownMenuItem className="w-full cursor-pointer">
                      Settings
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })} className="text-red-500 cursor-pointer">
                    Sign out
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <Link href="/login" className="flex w-full items-center">
                    <DropdownMenuItem className="w-full cursor-pointer gap-2">
                      <LogIn className="h-4 w-4" />
                      Sign in
                    </DropdownMenuItem>
                  </Link>
                  <Link href="/signup" className="flex w-full items-center">
                    <DropdownMenuItem className="w-full cursor-pointer">
                      Sign up
                    </DropdownMenuItem>
                  </Link>
                </>
              )}
              <DropdownMenuSeparator />
              <Link href="/pricing" className="flex w-full items-center">
                <DropdownMenuItem className="w-full cursor-pointer">
                  <span className="text-gradient-brand font-semibold">
                    Upgrade to Pro ✦
                  </span>
                </DropdownMenuItem>
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile hamburger */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-8 w-8"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile search bar */}
      {searchOpen && (
        <div className="md:hidden px-4 pb-3 border-t border-border/50">
          <div className="relative mt-2">
            <SearchBar />
          </div>
        </div>
      )}

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="md:hidden flex flex-col gap-1 px-4 pb-4 border-t border-border/50">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              {link.label}
              {link.badge && (
                <Badge className="text-[10px] px-1.5 gradient-brand text-white border-0">
                  {link.badge}
                </Badge>
              )}
            </Link>
          ))}
          <Link href="/posts/new" onClick={() => setMobileOpen(false)}>
            <Button className="w-full mt-2 gradient-brand text-white border-0">
              + Ask a Question
            </Button>
          </Link>
        </nav>
      )}
    </header>
  );
}
