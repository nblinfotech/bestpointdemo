/**
 * Per-slide settings for the homepage carousel that are not words: which of
 * the designed looks it uses and where its button goes. The words are in the
 * dictionary (home.slides). Filled from the admin's slides by applyContent.
 */
export type SlideMeta = { look: number; href: string };

export const defaultSlideLinks = ["/assemble-your-pc", "/gaming", "/laptops", "/products"];

export const heroSlides: SlideMeta[] = defaultSlideLinks.map((href, look) => ({ look, href }));
