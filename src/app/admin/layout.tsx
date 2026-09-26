import Sidebar from "@/components/admin/Sidebar";
import { headers } from "next/headers";
import "./admin.css"; // Enforces Tailwind CSS purely to the admin wrapper

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <main className="mobile-p-16 admin-font-scope" style={{ minHeight: '100vh', padding: '64px 48px', maxWidth: '1400px', margin: '0 auto', background: 'var(--color-canvas)' }}>
      <div className="flex-adaptive" style={{ display: 'flex', gap: '96px' }}>
        <Sidebar />
        <section style={{ flex: 1, minHeight: '500px' }}>
          {children}
        </section>
      </div>
    </main>
  );
}
