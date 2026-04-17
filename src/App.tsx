import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { RequireAuth } from "@/components/RequireAuth";
import { AuthCallbackPage } from "@/pages/AuthCallbackPage";
import { ActivityPage } from "@/pages/ActivityPage";
import { CompanyPage } from "@/pages/CompanyPage";
import { ContactDetailPage } from "@/pages/ContactDetailPage";
import { ContactsPage } from "@/pages/ContactsPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { FinancePage } from "@/pages/FinancePage";
import { LoginPage } from "@/pages/LoginPage";
import { SupportPage } from "@/pages/SupportPage";
import { PipelinePage } from "@/pages/PipelinePage";
import { TasksPage } from "@/pages/TasksPage";
import { TemplatesPage } from "@/pages/TemplatesPage";

export function App() {
  return (
    <Routes>
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="contacts/:id" element={<ContactDetailPage />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="pipeline" element={<PipelinePage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="company" element={<CompanyPage />} />
          <Route path="finance" element={<FinancePage />} />
          <Route path="support" element={<SupportPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
