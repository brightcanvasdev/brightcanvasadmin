export const WEBSITE_URL = "https://brightcanvas.in";

// Same rule the website uses for posts saved before slugs existed.
export const legacySlug = (title) =>
  (title || "").toLowerCase().replace(/[^a-z0-9\s]/g, "").trim().replace(/\s+/g, "_");

export const makeSlug = (text) =>
  (text || "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");

export const blogUrl = (blog) =>
  `${WEBSITE_URL}/blog/blogPage/${blog.slug || legacySlug(blog.blogTitle)}`;

export const formatPosted = (date, readTime) =>
  `${date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} - ${readTime} min read`;

export const readingTime = (html) =>
  String(Math.max(1, Math.ceil((html || "").replace(/<[^>]+>/g, " ").trim().split(/\s+/).length / 200)));

// The date a post first went live never changes when it is edited later.
export const publishFields = (blog, status) => {
  if (status !== "published") return { status };
  const old = (blog.datePosted || "").split(" - ")[0];
  const oldDate = /\d{4}/.test(old) ? new Date(`${old} UTC`) : null;
  const first = blog.publishedAt?.toDate?.() || (oldDate && !Number.isNaN(oldDate.getTime()) ? oldDate : new Date());
  return {
    status,
    publishedAt: first,
    datePosted: formatPosted(first, blog.readTime || "5"),
  };
};
