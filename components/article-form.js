"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ArticleForm({ categories, submitLabel = "Опубликовать" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = new FormData(form);
    setPending(true);
    setError("");
    let response;
    try {
      response = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: payload.get("title"),
          content: payload.get("content"),
          categoryId: Number(payload.get("categoryId")),
        }),
      });
    } catch {
      setError("Сеть недоступна. Попробуйте ещё раз.");
      setPending(false);
      return;
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.id) {
      setError(data.error || "Не удалось сохранить материал");
      setPending(false);
      return;
    }

    form.reset();
    router.refresh();
    router.push(`/article/${data.id}`);
  }

  if (categories.length === 0) {
    return <p className="text-sm text-muted-foreground">Сначала должны появиться рубрики.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="title">Заголовок</Label>
        <Input id="title" name="title" required maxLength={200} placeholder="О чём материал" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="categoryId">Рубрика</Label>
        <select
          id="categoryId"
          name="categoryId"
          required
          defaultValue={categories[0].id}
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="content">Текст</Label>
        <Textarea
          id="content"
          name="content"
          required
          maxLength={5000}
          rows={5}
          placeholder="Два-три предложения, как для утреннего выпуска"
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Сохраняем…" : submitLabel}
      </Button>
    </form>
  );
}
