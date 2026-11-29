import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { parseRecipe } from "../src/lib/markdown";

const recipesDir = path.resolve(import.meta.dirname, "../recipes");
const outputPath = path.resolve(import.meta.dirname, "../public/recipe-index.json");

const recipesOutDir = path.resolve(import.meta.dirname, "../public/recipes");

const files = fs.readdirSync(recipesDir).filter((f) => f.endsWith(".md"));

const index = files.map((file) => {
  const content = fs.readFileSync(path.join(recipesDir, file), "utf-8");
  const { data } = matter(content);

  const normaliseDate = (d: unknown): string => {
    if (d instanceof Date) return d.toISOString().split("T")[0];
    return d == null ? "" : String(d);
  };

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
      date: normaliseDate(entry.date),
      notes: entry.notes ?? "",
    })),
    created: normaliseDate(data.created),
    updated: normaliseDate(data.updated),
  };
});

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(index, null, 2));

// One static JSON file per recipe (frontmatter + body) so the site can render
// recipes without calling the GitHub API. Regenerated from scratch each build.
fs.rmSync(recipesOutDir, { recursive: true, force: true });
fs.mkdirSync(recipesOutDir, { recursive: true });
for (const file of files) {
  const recipe = parseRecipe(fs.readFileSync(path.join(recipesDir, file), "utf-8"));
  const slug = recipe.slug ?? path.basename(file, ".md");
  fs.writeFileSync(path.join(recipesOutDir, `${slug}.json`), JSON.stringify(recipe));
}

console.log(`Built recipe index: ${index.length} recipes → ${outputPath}`);
