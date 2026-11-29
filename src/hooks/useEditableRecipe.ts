import { useState, useEffect } from "react";
import type { Recipe } from "../types/recipe";
import { github } from "../lib/github-instance";
import { parseRecipe } from "../lib/markdown";
import { useAuth } from "./useAuth";

type State =
  | { slug: string; recipe: Recipe; sha: string; error: null }
  | { slug: string; recipe: null; sha: null; error: string };

/** Loads a recipe straight from the GitHub API, with the sha needed to save it. Editor only. */
export function useEditableRecipe(slug: string | undefined) {
  const [state, setState] = useState<State | null>(null);
  const { token } = useAuth();

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    github
      .fetchRecipeFile(slug, token)
      .then(({ content, sha }) => {
        if (!cancelled) setState({ slug, recipe: parseRecipe(content), sha, error: null });
      })
      .catch((err: Error) => {
        if (!cancelled) setState({ slug, recipe: null, sha: null, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [slug, token]);

  const current = state && state.slug === slug ? state : null;
  return {
    recipe: current?.recipe ?? null,
    sha: current?.sha ?? null,
    loading: slug !== undefined && current === null,
    error: current?.error ?? null,
  };
}
