// =============================
// Use Page Metadata
// =============================
import { useEffect } from "react";

const BRAND_SUFFIX = " | Taskify";
const MAX_TITLE_LENGTH = 60;
const MAX_DESCRIPTION_LENGTH = 160;

// Trims text to a maximum Unicode-character length.
const truncateText = (value, maxLength) => {
  const characters = Array.from(value);
  if (characters.length <= maxLength) return value;

  const shortened = characters.slice(0, maxLength - 1).join("");
  const wordBoundary = shortened.lastIndexOf(" ");
  const cutoff =
    wordBoundary > maxLength * 0.75 ? wordBoundary : shortened.length;

  return `${shortened.slice(0, cutoff).trimEnd()}…`;
};

// Creates or updates one document meta tag.
const updateMetaTag = (selector, attribute, value, content) => {
  let metaTag = document.head.querySelector(selector);

  if (!metaTag) {
    metaTag = document.createElement("meta");
    metaTag.setAttribute(attribute, value);
    document.head.append(metaTag);
  }

  metaTag.setAttribute("content", content);
};

// Formats the page title with the Taskify suffix.
const formatTitle = (pageTitle) => {
  const maxPageTitleLength = MAX_TITLE_LENGTH - BRAND_SUFFIX.length;
  const normalizedTitle = pageTitle.trim();
  return `${truncateText(normalizedTitle, maxPageTitleLength)}${BRAND_SUFFIX}`;
};

// Synchronizes document metadata from React state.
export const usePageMetadata = (
  pageTitle,
  description,
  { noIndex = false } = {},
) => {
  useEffect(() => {
    const title = formatTitle(pageTitle || "Task and Project Management");
    const normalizedDescription = (description || "")
      .trim()
      .replace(/\s+/g, " ");
    const metaDescription = truncateText(
      normalizedDescription,
      MAX_DESCRIPTION_LENGTH,
    );

    document.title = title;
    updateMetaTag(
      'meta[name="description"]',
      "name",
      "description",
      metaDescription,
    );
    updateMetaTag('meta[property="og:title"]', "property", "og:title", title);
    updateMetaTag(
      'meta[property="og:description"]',
      "property",
      "og:description",
      metaDescription,
    );
    updateMetaTag(
      'meta[name="twitter:title"]',
      "name",
      "twitter:title",
      title,
    );
    updateMetaTag(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      metaDescription,
    );
    updateMetaTag(
      'meta[name="robots"]',
      "name",
      "robots",
      noIndex ? "noindex, nofollow" : "index, follow",
    );
  }, [description, noIndex, pageTitle]);
};
// Synchronizes document title and description metadata.
