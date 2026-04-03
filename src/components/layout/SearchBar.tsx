"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setSuggestions(data);
        setIsOpen(true);
      } catch (err) {}
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && query.trim()) {
      setIsOpen(false);
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="relative w-full" ref={boxRef}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => { if (query) setIsOpen(true) }}
        placeholder="Search questions…"
        className="pl-9 h-8 text-sm bg-muted border-0 focus-visible:ring-1 focus-visible:ring-primary/50 w-full"
      />
      {isOpen && suggestions.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-popover border text-popover-foreground rounded-md shadow-md z-50 py-2">
          {suggestions.map((s) => (
            <Link 
              key={s.id} 
              href={`/posts/${s.id}`}
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 hover:bg-muted text-sm truncate"
            >
              <span className="font-semibold text-primary/70 mr-2 text-xs">{s.type === 'PROBLEM' ? 'Q:' : 'A:'}</span>
              {s.title}
            </Link>
          ))}
          <Link 
            href={`/search?q=${encodeURIComponent(query.trim())}`}
            onClick={() => setIsOpen(false)}
            className="block px-4 py-2 hover:bg-muted text-sm text-center text-primary font-semibold border-t mt-1 pt-2"
          >
            View all results
          </Link>
        </div>
      )}
    </div>
  );
}
