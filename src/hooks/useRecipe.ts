import { useState, useEffect, useCallback } from "react";
import type { Recipe } from "../types/recipe";
import { loadRecipe } from "../lib/recipe-store";

type State =
  | { slug: string; recipe: Recipe; error: null }
  | { slug: string; recipe: null; error: string };

/** Loads a recipe for viewing from the static site data. */
export function useRecipe(slug: string | undefined) {
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    loadRecipe(slug)
      .then((recipe) => {
        if (!cancelled) setState({ slug, recipe, error: null });
      })
      .catch((err: Error) => {
        if (!cancelled) setState({ slug, recipe: null, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  /** Show an updated copy straight away (e.g. after logging a cook). */
  const replace = useCallback(
    (recipe: Recipe) => setState({ slug: recipe.slug, recipe, error: null }),
    []
  );

  const current = state && state.slug === slug ? state : null;
  return {
    recipe: current?.recipe ?? null,
    loading: slug !== undefined && current === null,
    error: current?.error ?? null,
    replace,
  };
}
