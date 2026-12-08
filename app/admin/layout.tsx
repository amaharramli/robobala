import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "İdarə Otağı · RoboBala",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-canvas">{children}</div>;
}
