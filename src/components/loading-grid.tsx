export default function LoadingGrid() {
  return (<div aria-busy="true" aria-label="Loading" className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-4 p-4 md:grid-cols-4">
    {Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-tile bg-hairline-soft" />)}</div>);
}
