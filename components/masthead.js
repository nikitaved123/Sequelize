import Link from "next/link";

export function Masthead() {
  return (
    <header className="border-b border-foreground/15">
      <div className="h-1.5 bg-primary" />
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium tracking-[0.28em] text-primary uppercase">
            Ежедневная лента
          </p>
          <Link
            href="/"
            className="font-heading text-4xl leading-none tracking-tight sm:text-5xl"
          >
            Городской вестник
          </Link>
        </div>
        <nav className="flex gap-5 text-sm">
          <Link href="/" className="underline-offset-4 hover:underline">
            Лента
          </Link>
          <Link href="/queries" className="underline-offset-4 hover:underline">
            Запросы
          </Link>
        </nav>
      </div>
    </header>
  );
}
