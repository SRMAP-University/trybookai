/**
 * Quality rules for the books that represent BookAI in public: the home page
 * shelf, the /books library, genre pages, the sitemap and search indexing.
 *
 * Nothing here deletes or hides a book from its author or from its own URL.
 * It only decides which public books we put in front of new visitors and
 * search engines.
 */

type ShowcaseCandidate = {
  title: string;
  description?: string | null;
  genre?: string | null;
};

/** Titles that read as placeholders or tests rather than a real book. */
const PLACEHOLDER_TITLE =
  /^(test\b|testing\b|untitled\b|asdf|qwerty|sample\b|book\s*\d*$|my book$|new book$|[.\-_\s]+$)/i;

/**
 * Words that mark a book as adult or abusive. Matched on whole words so
 * "grape" or "Essex" don't trip it. Kept deliberately short: a false positive
 * only keeps a book off the showcase and out of the index.
 */
const MATURE_TERMS =
  /(^|[^\p{L}\p{N}])(18\+|nsfw|smut|erotic|erotica|explicit|sexual|sexually|non-?con|dub-?con|rape|incest|porn|hentai)(?=$|[^\p{L}\p{N}])/iu;

/** A real-looking title: 4+ characters, at least 3 letters, not a placeholder. */
export function isShowcaseTitle(title: string): boolean {
  const trimmed = title.trim();
  if (trimmed.length < 4) return false;
  const letters = trimmed.match(/\p{L}/gu)?.length ?? 0;
  if (letters < 3) return false;
  return !PLACEHOLDER_TITLE.test(trimmed);
}

export function isMatureBook(book: ShowcaseCandidate): boolean {
  return [book.title, book.description, book.genre].some(
    (text) => Boolean(text) && MATURE_TERMS.test(text as string)
  );
}

/** Fit to list in the public library, genre pages and the sitemap. */
export function isListableBook(book: ShowcaseCandidate): boolean {
  return isShowcaseTitle(book.title) && !isMatureBook(book);
}

/**
 * Fit for the home page shelf, the first books a new visitor sees: listable,
 * plus a written description of at least a sentence.
 */
export function isHomeShowcaseBook(book: ShowcaseCandidate): boolean {
  const description = book.description?.trim() ?? "";
  return isListableBook(book) && description.length >= 40;
}
