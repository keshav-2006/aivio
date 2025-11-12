"use client"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { useParams } from "next/navigation"
import ProtectedRoute from "@/components/ProtectedRoute"

import RecruiterDashboard from "@/components/RecruiterDashboard"
import StudentDashboard from "@/components/StudentDashboard"
import TPODashboard from "@/components/TpoDashboard"
import CandidateDashboard from "@/components/CandidateDashboard"
import AdminDashboard from "@/components/AdminDashboard"


export default function Page() {
  const params = useParams();
  const role = (params?.role as string)?.toLowerCase();

  const renderDashboard = () => {
    switch (role) {
      case "recruiter":
        return <RecruiterDashboard />;
      case "student":
        return <StudentDashboard />;
      case "tpo":
        return <TPODashboard />;
      case "candidate":
        return <CandidateDashboard />;
      case "admin":
        return <AdminDashboard />;
      default:
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold">Welcome to AI Mock Interview Dashboard</h1>
            <p>Please select a valid role in the URL.</p>
          </div>
        );
    }
  };

  return (
    <ProtectedRoute>
      <div>
        {renderDashboard()}
      </div>
    </ProtectedRoute>
  );
}
