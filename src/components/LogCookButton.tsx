import { useState } from "react";
import type { Recipe } from "../types/recipe";
import { logCook } from "../lib/cook-log";

interface LogCookButtonProps {
  slug: string;
  token: string;
  onLogged: (recipe: Recipe) => void;
}

const pill =
  "border border-line text-tag-ink rounded-full px-3 py-1.5 text-xs hover:border-accent hover:text-accent transition-colors disabled:opacity-50";

/** "Cooked today": adds a cook log entry for today without opening the editor. */
export default function LogCookButton({ slug, token, onLogged }: LogCookButtonProps) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={pill}>
        Cooked today
      </button>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      onLogged(await logCook(slug, notes, token));
      setNotes("");
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the cook log entry");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="w-full">
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes (optional)"
          aria-label="Cook log notes"
          autoFocus
          disabled={saving}
          className="flex-1 min-w-40 bg-field border border-line rounded-md px-3 py-1.5 text-sm"
        />
        <button type="submit" disabled={saving} className={pill}>
          {saving ? "Saving…" : "Log it"}
        </button>
        <button type="button" disabled={saving} onClick={() => setOpen(false)} className="text-xs text-muted hover:text-ink px-1">
          Cancel
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-danger mt-2">{error}</p>}
    </form>
  );
}
