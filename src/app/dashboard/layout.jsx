import Sidebar from "@/components/dashboard/Sidebar";

export const metadata = {
  title: "Admin Dashboard | Portfolio",
  description: "Admin panel for managing portfolio content",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#050505] text-white flex">
      <Sidebar />
      <main className="flex-1 min-w-0 px-4 pt-20 pb-8 sm:px-8 lg:ml-64 lg:pt-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
