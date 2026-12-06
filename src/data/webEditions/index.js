// Web editions: publications rebuilt as full web pages (text, charts, models) on top of
// their PDF page. Keyed by the publication id the Drive sync gives the PDF.
// Each edition can carry a `publication` fallback so the page can be previewed before
// the PDF is in Drive; the Drive entry replaces it automatically (see lib/publications.js).
import canNvidiaKeepItsCustomers from "./hf-can-nvidia-keep-its-customers.js";

export const webEditions = {
  [canNvidiaKeepItsCustomers.id]: canNvidiaKeepItsCustomers,
};

export function webEditionFor(id) {
  return webEditions[id] || null;
}

export function pendingPublications(libraryKey) {
  return Object.values(webEditions)
    .filter((edition) => edition.library === libraryKey && edition.publication)
    .map((edition) => ({ id: edition.id, ...edition.publication, pending: true }));
}
