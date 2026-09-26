import Sidebar from "@/components/admin/Sidebar";
import { headers } from "next/headers";
import "./admin.css"; // Enforces Tailwind CSS purely to the admin wrapper

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <main className="admin-font-scope flex" style={{ height: '100vh', overflow: 'hidden', background: 'var(--color-canvas)', width: '100%' }}>
      <Sidebar />
      <section style={{ flex: 1, padding: '48px 48px', height: '100vh', overflowY: 'auto', overflowX: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ maxWidth: '1600px', width: '100%', margin: '0 auto' }}>
          {children}
        </div>
      </section>
    </main>
  );
}
