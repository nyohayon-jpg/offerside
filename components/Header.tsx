"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useSignedIn } from "@/hooks/useSignedIn";

const links = [
  { href: "/dashboard", label: "Offers" },
  { href: "/colleges", label: "Colleges" },
  { href: "/player", label: "Player" },
  { href: "/profile", label: "Account" },
];

const Header = () => {
  const pathname = usePathname();
  const isSignedIn = useSignedIn();

  return (
    <header className="sticky top-0 z-30 bg-pitch-900 text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
        <Link href="/" className="display text-lg sm:text-xl">
          Offerside
        </Link>
        {isSignedIn ? (
          <nav aria-label="Main" className="-mr-2 flex text-xs font-medium sm:mr-0 sm:text-sm">
            {links.map((link) => {
              const isHere = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isHere ? "page" : undefined}
                  className={`rounded-md px-1.5 py-2 sm:px-3 ${
                    isHere ? "bg-white/15" : "text-white/80 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        ) : (
          // Hidden, not removed, while we check: the page then doesn't jump.
          <Button
            asChild
            size="sm"
            className={`bg-white text-pitch-900 hover:bg-white/90 ${
              isSignedIn === null ? "invisible" : ""
            }`}
          >
            <Link href="/#sign-in">Sign in</Link>
          </Button>
        )}
      </div>
    </header>
  );
};

export default Header;
