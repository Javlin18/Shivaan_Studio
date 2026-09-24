import Sidebar from "@/components/admin/Sidebar";
import { headers } from "next/headers";
import "./admin.css"; // Enforces Tailwind CSS purely to the admin wrapper

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans selection:bg-ink selection:text-canvas">
      <Sidebar />
      <main className="pl-[250px] min-h-screen border-l border-line p-10">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
