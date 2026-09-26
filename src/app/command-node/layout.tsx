import Sidebar from "@/components/command-node/Sidebar";
import { headers } from "next/headers";
import "./command-node.css"; // Enforces Tailwind CSS purely to the admin wrapper

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <main className="admin-font-scope flex" style={{ height: 'calc(100vh / 0.9)', overflow: 'hidden', background: 'var(--color-canvas)', width: '100%' }}>
      <Sidebar />
      <section style={{ flex: 1, padding: '48px 48px', height: 'calc(100vh / 0.9)', overflowY: 'auto', overflowX: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ maxWidth: '1600px', width: '100%', margin: '0 auto' }}>
          {children}
        </div>
      </section>
    </main>
  );
}
