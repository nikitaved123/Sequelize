"use client";

export default function Error({ reset }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-heading text-4xl">Лента не открылась</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Запрос к базе оборвался. Повторите загрузку — таблицы поднимет sync().
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
      >
        Повторить
      </button>
    </main>
  );
}
