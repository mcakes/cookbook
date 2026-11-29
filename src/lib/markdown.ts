import "./buffer-polyfill";
import matter from "gray-matter";
import type { Recipe } from "../types/recipe";

function toDateString(d: unknown): string {
  if (d instanceof Date) return d.toISOString().split("T")[0];
  return d == null ? "" : String(d);
}

export function parseRecipe(markdown: string): Recipe {
  const { data, content } = matter(markdown);
  return {
    title: data.title,
    slug: data.slug,
    tags: data.tags ?? [],
    rating: data.rating ?? undefined, // a blank `rating:` parses as null
    servings: data.servings,
    prep_time: data.prep_time,
    cook_time: data.cook_time,
    image: data.image,
    ingredients: data.ingredients ?? [],
    cook_log: (data.cook_log ?? []).map((entry: { date: unknown; notes?: string }) => ({
      date: toDateString(entry.date),
      notes: entry.notes ?? "",
    })),
    created: toDateString(data.created),
    updated: toDateString(data.updated),
    body: content.trim(),
  };
}

export function serializeRecipe(recipe: Recipe): string {
  const { body, ...frontmatter } = recipe;
  // Remove undefined values — YAML serializer can't handle them
  const clean = Object.fromEntries(
    Object.entries(frontmatter).filter(([, v]) => v !== undefined)
  );
  return matter.stringify(`\n${body}\n`, clean);
}
