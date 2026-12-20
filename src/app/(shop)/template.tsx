// A template remounts on navigation, so the enter animation replays. A layout stays mounted and would not.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter flex flex-1 flex-col">{children}</div>;
}
