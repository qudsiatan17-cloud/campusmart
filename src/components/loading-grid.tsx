export default function LoadingGrid() {
  return (<div aria-busy="true" aria-label="Loading" className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-4 gap-y-8 px-4 py-8 md:grid-cols-3 md:px-6 lg:grid-cols-4 lg:px-8 xl:grid-cols-5">
    {Array.from({ length: 10 }, (_, i) => (<div key={i}><div className="aspect-[4/5] animate-pulse rounded-tile bg-hairline-soft" /><div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-hairline-soft" /><div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-hairline-soft" /></div>))}</div>);
}
