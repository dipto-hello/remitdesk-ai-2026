import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { AdminPage } from './pages/AdminPage';
import { AppContractsPage } from './pages/AppContractsPage';
import { AppIntakePage } from './pages/AppIntakePage';
import { AppInvoicesPage } from './pages/AppInvoicesPage';
import { AppPayoutPage } from './pages/AppPayoutPage';
import { AppTaxPage } from './pages/AppTaxPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { AuditPage } from './pages/AuditPage';
import { DataPage } from './pages/DataPage';
import { DemoAdminPage } from './pages/DemoAdminPage';
import { DemoUserPage } from './pages/DemoUserPage';
import { DocumentationPage } from './pages/DocumentationPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PitchDeckPage } from './pages/PitchDeckPage';
import { PresentationPage } from './pages/PresentationPage';
import { PromptPage } from './pages/PromptPage';
import { SecurityPage } from './pages/SecurityPage';

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/app" element={<AppIntakePage />} />
              <Route path="/app/payout" element={<AppPayoutPage />} />
              <Route path="/app/contracts" element={<AppContractsPage />} />
              <Route path="/app/invoices" element={<AppInvoicesPage />} />
              <Route path="/app/tax" element={<AppTaxPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/demo-user" element={<DemoUserPage />} />
              <Route path="/demo-admin" element={<DemoAdminPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/data" element={<DataPage />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="/architecture" element={<ArchitecturePage />} />
              <Route path="/presentation" element={<PresentationPage />} />
              <Route path="/pitchdeck" element={<PitchDeckPage />} />
              <Route path="/audit" element={<AuditPage />} />
              <Route path="/documentation" element={<DocumentationPage />} />
              <Route path="/prompt" element={<PromptPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
