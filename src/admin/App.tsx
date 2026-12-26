import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import { LoginScreen } from "./Login";
import { Layout } from "./Layout";
import { Dashboard } from "./Dashboard";
import { EnquiryDetail, EnquiryList } from "./Enquiries";
import { EnrollmentDetail, EnrollmentList } from "./Enrollments";
import { CertificateList, IssueCertificate } from "./Certificates";
import { LeadsBoard } from "./Leads";
import { ContactDetailPage, ContactList } from "./Contacts";
import { BatchDetailPage, BatchList } from "./Batches";
import { ComposeMessage, MessageLog, TemplatesPage } from "./Messages";
import { BlogEditor, BlogList } from "./Blog";
import { CaseEditor, CaseList, LabAdmin } from "./Work";
import { ContentPage, SeoPageView, SettingsPage } from "./Website";
import { ToastProvider } from "./ui";

function Gate() {
  const { session } = useAuth();
  if (!session) return <LoginScreen />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/enquiries" element={<EnquiryList />} />
        <Route path="/enquiries/:id" element={<EnquiryDetail />} />
        <Route path="/enrollments" element={<EnrollmentList />} />
        <Route path="/enrollments/:id" element={<EnrollmentDetail />} />
        <Route path="/certificates" element={<CertificateList />} />
        <Route path="/certificates/new" element={<IssueCertificate />} />
        <Route path="/leads" element={<LeadsBoard />} />
        <Route path="/contacts" element={<ContactList />} />
        <Route path="/contacts/:id" element={<ContactDetailPage />} />
        <Route path="/batches" element={<BatchList />} />
        <Route path="/batches/:id" element={<BatchDetailPage />} />
        <Route path="/messages" element={<MessageLog />} />
        <Route path="/messages/new" element={<ComposeMessage />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/blog" element={<BlogList />} />
        <Route path="/blog/:id" element={<BlogEditor />} />
        <Route path="/work" element={<CaseList />} />
        <Route path="/work/:id" element={<CaseEditor />} />
        <Route path="/lab" element={<LabAdmin />} />
        <Route path="/content" element={<ContentPage />} />
        <Route path="/seo" element={<SeoPageView />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/admin">
      <AuthProvider>
        <ToastProvider>
          <Gate />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
