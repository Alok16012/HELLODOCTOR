// Re-mounts on every top-level navigation, so each page fades in.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="fade-enter flex flex-col flex-1">{children}</div>;
}
