export type PageLink = {
  left: number;
  top: number;
  width: number;
  height: number;
  target: number | string;
  icon?: boolean;
};

export type BookPage = {
  number: number;
  image: string;
  ratio: number;
  links: PageLink[];
};

export type Book = {
  name: string;
  count: number;
  page: (number: number, signal: AbortSignal, thumbnail?: boolean) => Promise<BookPage>;
};

export function spread(page: number, count: number, single: boolean) {
  const first = single || page === 1 ? page : page - (page % 2);
  const last = single || first === 1 ? first : Math.min(first + 1, count);
  return { first, last };
}

// An old page link can outlive the edition it pointed to.
export function pageFromHash(hash: string, count: number) {
  const match = /^#page\/([1-9]\d*)$/.exec(hash);
  return match && Number(match[1]) <= count ? Number(match[1]) : 1;
}

// The first stop is the cover. Desktop stops after it start at 2, 4, 6, …
export function pageAtStop(stop: number, single: boolean) {
  return single ? stop + 1 : Math.max(1, stop * 2);
}

export function webLink(url: unknown) {
  if (typeof url !== "string") return;
  try {
    const parsed = new URL(url);
    if (["http:", "https:", "mailto:"].includes(parsed.protocol)) return parsed.href;
  } catch {
    // Relative paths and unsupported PDF actions are not web links.
  }
}
