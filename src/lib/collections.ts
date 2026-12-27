export function matchesSearch(query: string, ...values: Array<string | number | null | undefined>) {
  const term = query.trim().toLocaleLowerCase();
  return !term || values.some((value) => String(value ?? "").toLocaleLowerCase().includes(term));
}

export function sortBy<T>(items: readonly T[], selector: (item: T) => string | number, direction: "asc" | "desc" = "asc") {
  const sign = direction === "asc" ? 1 : -1;
  return [...items].sort((left, right) => {
    const a = selector(left); const b = selector(right);
    return (typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" })) * sign;
  });
}

export function paginate<T>(items: readonly T[], requestedPage: number, pageSize: number) {
  const size = Math.max(1, Math.floor(pageSize));
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(pages, Math.max(1, Math.floor(requestedPage)));
  return { items: items.slice((page - 1) * size, page * size), page, pages, count: items.length };
}
