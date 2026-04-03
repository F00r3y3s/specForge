"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Layers,
  ArrowUpDown,
  FlaskConical,
  ShieldAlert,
  MessagesSquare,
  TrendingUp,
  Bookmark,
  Users,
  Tag,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const categories = [
  {
    name: "Upstream",
    slug: "upstream",
    icon: Layers,
    description: "Exploration & production",
    count: 0,
  },
  {
    name: "Midstream",
    slug: "midstream",
    icon: ArrowUpDown,
    description: "Transportation & storage",
    count: 0,
  },
  {
    name: "Downstream",
    slug: "downstream",
    icon: FlaskConical,
    description: "Refining & marketing",
    count: 0,
  },
  {
    name: "HSE",
    slug: "hse",
    icon: ShieldAlert,
    description: "Health, Safety & Environment",
    count: 0,
  },
  {
    name: "General",
    slug: "general",
    icon: MessagesSquare,
    description: "General industry Q&A",
    count: 0,
  },
];

const exploreLinks = [
  { href: "/", label: "Latest", icon: TrendingUp },
  { href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
  { href: "/tags", label: "Tags", icon: Tag },
  { href: "/experts", label: "Experts", icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-56 xl:w-64 shrink-0 gap-6 py-6 pr-4">
      {/* Explore */}
      <section>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Explore
        </p>
        <nav className="flex flex-col gap-0.5">
          {exploreLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                pathname === href
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>
      </section>

      {/* Categories */}
      <section>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Categories
        </p>
        <nav className="flex flex-col gap-0.5">
          {categories.map(({ name, slug, icon: Icon, count }) => (
            <Link
              key={slug}
              href={`/categories/${slug}`}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors group ${
                pathname === `/categories/${slug}`
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 truncate">{name}</span>
              {count > 0 && (
                <Badge
                  variant="secondary"
                  className="text-[10px] px-1.5 py-0 h-4"
                >
                  {count}
                </Badge>
              )}
            </Link>
          ))}
        </nav>
      </section>

      {/* Pro upsell */}
      <section className="mt-auto">
        <div className="rounded-xl gradient-brand p-4 text-white">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
            PetroHub Pro
          </p>
          <p className="text-sm font-bold mb-0.5">Unlock AI Features</p>
          <p className="text-xs opacity-75 mb-3 leading-relaxed">
            Semantic search, AI chat & content enrichment.
          </p>
          <Link
            href="/pricing"
            className="block w-full text-center rounded-lg bg-white/20 hover:bg-white/30 transition-colors text-white text-xs font-semibold py-2"
          >
            Upgrade →
          </Link>
        </div>
      </section>
    </aside>
  );
}
