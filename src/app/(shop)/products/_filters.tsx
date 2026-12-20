type Props = {
  idp: string;
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  sort?: string;
  categories: { id: string; slug: string; path: string }[];
};

const field = "h-10 rounded-pill bg-canvas-alt px-4";

function Fields({ idp, q, category, min, max, sort, categories }: Props) {
  return (
    <>
      {q && <input type="hidden" name="q" value={q} />}
      <label className="sr-only" htmlFor={idp + "cat"}>Category</label>
      <select id={idp + "cat"} name="category" defaultValue={category ?? ""} className={field}>
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.slug}>{c.path}</option>
        ))}
      </select>
      <input name="min" type="number" min="0" aria-label="Minimum price" placeholder="Min Rs" defaultValue={min} className={field + " w-28"} />
      <input name="max" type="number" min="0" aria-label="Maximum price" placeholder="Max Rs" defaultValue={max} className={field + " w-28"} />
      <select name="sort" aria-label="Sort by" defaultValue={sort ?? ""} className={field}>
        <option value="">Newest</option>
        <option value="low">Price: low to high</option>
        <option value="high">Price: high to low</option>
      </select>
      <button className="h-10 rounded-pill bg-accent px-5 text-white">Apply</button>
    </>
  );
}

/** One search box lives in the header; phones collapse the rest behind a Filters button. */
export function Filters(props: Omit<Props, "idp">) {
  const active = [props.category, props.min, props.max, props.sort].filter(Boolean).length;
  return (
    <>
      <details className="my-4 md:hidden">
        <summary className="inline-flex h-10 cursor-pointer list-none items-center rounded-pill bg-canvas-alt px-5">
          Filters{active ? " (" + active + ")" : ""}
        </summary>
        <form className="mt-3 flex flex-col gap-2">
          <Fields {...props} idp="m-" />
        </form>
      </details>
      <form className="my-5 hidden flex-wrap items-center gap-2 md:flex">
        <Fields {...props} idp="d-" />
      </form>
    </>
  );
}
