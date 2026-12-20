export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main id="main" className="m-auto w-full max-w-sm px-4 py-12">{children}</main>;
}
