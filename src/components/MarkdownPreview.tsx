import ReactMarkdown, { type Components } from "react-markdown";
import { Link } from "react-router-dom";
import remarkGfm from "remark-gfm";

interface MarkdownPreviewProps {
  content: string;
}

/** Recipes link to each other by filename (`other-recipe.md`), as they would on GitHub. */
const RECIPE_LINK = /^(?:\.\/)?([\w-]+)\.md$/;

const components: Components = {
  a({ href, children }) {
    const slug = href?.match(RECIPE_LINK)?.[1];
    if (slug) return <Link to={`/recipe/${slug}`}>{children}</Link>;
    return <a href={href}>{children}</a>;
  },
};

export default function MarkdownPreview({ content }: MarkdownPreviewProps) {
  return (
    <div
      className="prose prose-stone max-w-none
        prose-headings:font-display prose-headings:text-ink prose-headings:font-medium
        prose-p:text-ink prose-p:leading-relaxed
        prose-a:text-accent hover:prose-a:text-accent-hover
        prose-strong:text-ink
        prose-code:bg-wash prose-code:text-tag-ink prose-code:px-1 prose-code:rounded prose-code:before:content-none prose-code:after:content-none
        prose-li:text-ink
        [&_ol>li::marker]:text-accent [&_ol>li::marker]:font-display [&_ol>li::marker]:italic"
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{content}</ReactMarkdown>
    </div>
  );
}
