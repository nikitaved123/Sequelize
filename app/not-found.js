import Link from "next/link";
import { Masthead } from "@/components/masthead";

export default function NotFound() {
  return (
    <>
      <Masthead />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">404</p>
        <h1 className="font-heading mt-2 text-4xl">Материал не найден</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          В таблице Articles нет записи с таким id.
        </p>
        <Link href="/" className="mt-6 inline-block text-sm underline-offset-4 hover:underline">
          Вернуться в ленту
        </Link>
      </main>
    </>
  );
}
