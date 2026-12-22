import Link from "next/link";

const links = [
  { href: "/dashboard", label: "Offers" },
  { href: "/player", label: "Player" },
  { href: "/profile", label: "Account" },
];

const Header = () => (
  <header className="bg-green-900 text-white">
    <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
      <Link href="/" className="text-lg font-bold">
        Offerside
      </Link>
      <nav className="flex gap-4 text-sm">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="hover:underline">
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  </header>
);

export default Header;
