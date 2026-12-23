// The normal frame of a page: centered, with space around it. The home page doesn't use
// it, because its colored bands run from edge to edge.
export function Page({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-12">{children}</div>;
}
