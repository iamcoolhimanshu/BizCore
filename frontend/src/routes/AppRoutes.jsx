import React from "react";
import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Login from "../auth/login";
const LandingPage = React.lazy(() => import("../pages/landing/LandingPage"));
import Register from "../auth/Register";
import ForgotPassword from "../auth/ForgotPassword";
import ResetPassword from "../auth/Resetpassword";
import OAuthCallback from "../auth/OAuthCallback";

// Core Launcher & Enterprise Sales
import AllMenusLauncher from "../pages/launcher/AllMenusLauncher";
import Dashboard from "../pages/dashboard/Dashboard";
import Leads from "../pages/leads/Leads";
import Deals from "../pages/deals/Deals";
import CreateSalesOrder from "../pages/deals/CreateSalesOrder";
import CreateBant from "../pages/deals/CreateBant";
import PipelineSetup from "../pages/pipeline/PipelineSetup";
import DealPipeline from "../pages/pipeline/DealPipeline";
import Contact from "../pages/contact/Contact";
import Company from "../pages/company/Company";
import Product from "../pages/product/Product";
import ProductVerifyPage from "../pages/product/ProductVerifyPage";
import Quotes from "../pages/quotes/Quotes";
import SalesOrder from "../pages/salesorder/SalesOrder";
import B2BReturnOrder from "../pages/returnorder/B2BReturnOrder";
import Dealer from "../pages/dealer/Dealer";
import PartnerStoreMaster from "../pages/partner/PartnerStore";
import Documents from "../pages/documents/Documents";
import Calls from "../pages/calls/Calls";
import Meetings from "../pages/meetings/Meetings";
import Tasks from "../pages/tasks/Tasks";

// Retail Sales
import Customer360 from "../pages/customer360/Customer360";
import HouseholdMaster from "../pages/household/HouseholdMaster";
import LoyaltyProgram from "../pages/loyalty/LoyaltyProgram";
import OffersCoupons from "../pages/offers/OffersCoupons";
import PriceList from "../pages/pricelist/PriceList";
import CartManagement from "../pages/cart/CartManagement";
import POSTerminal from "../pages/pos/POSTerminal";
import POSAppMasterPage from "../pages/pos/POSAppMasterPage";
import ReturnsExchanges from "../pages/returns/ReturnsExchanges";
import ComplaintTicket from "../pages/complaint/ComplaintTicket";
import AppointmentManagement from "../pages/appointment/AppointmentManagement";
import PublicBookingPage from "../pages/appointment/PublicBookingPage";
import FeesManagement from "../pages/fees/FeesManagement";

// Marketing
import LeadScoring from "../pages/leadscore/Leadscoring";
import LeadCollaborationManager from "../pages/leadcollaboration/LeadCollaborationManager";
import CustomerCollaborationPortal from "../pages/leadcollaboration/CustomerCollaborationPortal";
import LeadScraping from "../pages/leadscraping/LeadScraping";
import FormKeysPage from "../pages/leadscraping/FormKeysPage";
import PublicLeadForm from "../pages/leadscraping/PublicLeadForm";
import DataBankList from "../pages/databank/DataBankList";
import DataBankDetails from "../pages/databank/DataBankDetails";
import CompanyDetails from "../pages/databank/CompanyDetails";
import Campaign from "../pages/campaign/Campaign";
import VideoMeeting from "../pages/video-meeting/VideoMeeting";
import WhatsAppOperations from "../pages/whatsapp/WhatsAppOperations";
import EmailSequence from "../pages/emailsequence/EmailSequence";
import Internationalization from "../pages/internationalization/Internationalization";
import MarketingCRMTerminal from "../pages/marketingcrm/MarketingCRMTerminal";
import LeadSourceMaster from "../pages/leadsource/Leadsources";

// Core Setup & Platform Administration
import Users from "../pages/users/Users";
import UserFormPage from "../pages/users/UserFormPage";
import BusinessUnit from "../pages/businessunit/BusinessUnit";
import Department from "../pages/department/Department";
import Customers from "../pages/customers/Customers";
import GeographyMaster from "../pages/geography/GeographyMaster";
import OrgSetup from "../pages/orgsetup/OrgSetup";
import SystemSettings from "../pages/systemsettings/SystemSettings";
import CurrencySettings from "../pages/settings/CurrencySettings";
import TimeZoneSettingsPage from "../timezone/pages/TimeZoneSettingsPage";
import Templates from "../pages/templates/Templates";
import DynamicFormExtensionPage from "../pages/dynamic-form/DynamicFormExtensionPage";
import AIRuleEngine from "../pages/airuleengine/AIRuleEngine";
import RuleEngine from "../pages/ruleengine/RuleEngine";
import ApiGateway from "../pages/security/ApiGateway";
import Webhook from "../pages/security/Webhook";
import DocumentSequence from "../pages/security/DocumentSequence";
import MenuAccessControl from "../pages/security/MenuAccessControl";
import ApprovalHierarchy from "../pages/approvalhierarchy/ApprovalHierarchy";
import RoleMaster from "../pages/rolemaster/RoleMaster";
import LevelMaster from "../pages/levelmaster/LevelMaster";
import UploadManagement from "../pages/uploadmanagement/UploadManagement";
import CalendarRules from "../pages/calendar/CalendarRules";
import Alerts from "../pages/alerts/Alerts";
import PartnerPortal from "../pages/partner-portal/PartnerPortal";
import PublicFeedbackPage from "../pages/feedback/PublicFeedbackPage";
import InvoiceLabelTemplatePage from "../pages/setup/InvoiceLabelTemplatePage";
import LeadDealTemplatePage from "../pages/setup/LeadDealTemplatePage";
import MfgTypeMasterPage from "../pages/mfgtype/MfgTypeMasterPage";
import NotFound from "../pages/NotFound";

import { NavigationProvider } from "../context/NavigationContext";
import { useMenuAccess } from "../context/MenuAccessContext";
import { isTokenValid, getAuthItem, isAdminOrSuperAdmin } from "../auth/authUtils";

const isAuth = () => isTokenValid();
const isSuperAdminUser = () => getAuthItem("isSuperAdmin") === "true";

const isNoOrgUser = () => {
  const isSuperAdmin = getAuthItem("isSuperAdmin") === "true";
  if (isSuperAdmin) return false;
  const accountId = getAuthItem("accountId") || "";
  return !accountId;
};

const NO_ORG_ALLOWED_PAGES = new Set([
  "all-menus",
  "dashboard",
  "master",
  "org-setup",
  "pipeline",
  "system-settings",
  "users",
  "mfg-type-master",
  "invoice-label-template",
  "lead-deal-template",
  "dynamic-form-extension",
]);

function AuthenticatedLayout() {
  const { refreshMenuAccess } = useMenuAccess();

  React.useEffect(() => {
    refreshMenuAccess();
  }, [refreshMenuAccess]);

  if (!isAuth()) return <NotFound />;

  return (
    <NavigationProvider>
      <MainLayout>
        <React.Suspense
          fallback={
            <div className="flex items-center justify-center p-12 text-slate-400 font-medium">
              Loading module...
            </div>
          }
        >
          <Outlet />
        </React.Suspense>
      </MainLayout>
    </NavigationProvider>
  );
}

function Protected({ children, pageKey }) {
  const location = useLocation();
  const { canViewMenu } = useMenuAccess();

  if (isNoOrgUser() && !NO_ORG_ALLOWED_PAGES.has(pageKey)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (
    pageKey !== "all-menus" &&
    pageKey !== "dashboard" &&
    !isAdminOrSuperAdmin() &&
    !canViewMenu(location.pathname)
  ) {
    return (
      <div
        style={{
          minHeight: "82vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 20% 20%, rgba(16, 185, 129, 0.08), transparent 45%), radial-gradient(circle at 80% 80%, rgba(79, 70, 229, 0.1), transparent 45%), #F8FAFC",
          padding: 24,
        }}
      >
        <div
          style={{
            maxWidth: 640,
            width: "100%",
            background: "#FFFFFF",
            borderRadius: 26,
            overflow: "hidden",
            border: "1.5px solid #E2E8F0",
            boxShadow: "0 28px 70px rgba(15, 23, 42, 0.14)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #059669 0%, #0891B2 48%, #4F46E5 100%)",
              padding: "44px 36px 38px",
              position: "relative",
            }}
          >
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: 24,
                background: "rgba(255, 255, 255, 0.2)",
                backdropFilter: "blur(10px)",
                border: "1.5px solid rgba(255, 255, 255, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 18px",
                boxShadow: "0 10px 28px rgba(0, 0, 0, 0.16)",
              }}
            >
              <svg
                width="42"
                height="42"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <span
              style={{
                display: "inline-block",
                padding: "5px 15px",
                borderRadius: 999,
                background: "rgba(255, 255, 255, 0.22)",
                color: "#FFFFFF",
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginBottom: 10,
              }}
            >
              Restricted Area
            </span>
            <h2 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: "#FFFFFF", letterSpacing: "-0.01em" }}>
              You Don&apos;t Have Access
            </h2>
          </div>
          <div style={{ padding: "36px 40px 42px" }}>
            <p style={{ margin: "0 0 28px", fontSize: 15.5, color: "#475569", lineHeight: 1.65 }}>
              This menu is currently hidden for your role by your Administrator. If you need permission to view{" "}
              <strong style={{ color: "#1E293B" }}>{location.pathname}</strong>, please request access from your Admin.
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
              <a
                href="#/all-menus"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "13px 28px",
                  borderRadius: 12,
                  background: "linear-gradient(135deg, #059669 0%, #4F46E5 100%)",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  fontSize: 14.5,
                  textDecoration: "none",
                  boxShadow: "0 8px 20px rgba(5, 150, 105, 0.3)",
                }}
              >
                Back to All Modules
              </a>
              <a
                href="#/dashboard"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "13px 24px",
                  borderRadius: 12,
                  background: "#F1F5F9",
                  color: "#334155",
                  fontWeight: 700,
                  fontSize: 14.5,
                  textDecoration: "none",
                  border: "1.5px solid #E2E8F0",
                }}
              >
                Go to Dashboard
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return children;
}

function SuperAdminProtected({ children }) {
  if (!isSuperAdminUser()) return <Navigate to="/dashboard" replace />;
  return children;
}

function AdminOrSuperAdminProtected({ children }) {
  if (!isAdminOrSuperAdmin()) return <Navigate to="/all-menus" replace />;
  return children;
}

function RequireAuth({ children }) {
  if (!isAuth()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function AppRoutes() {
  return (
    <React.Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen bg-slate-900 text-slate-400 font-medium">
          Loading application...
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/oauth/callback" element={<OAuthCallback />} />

        {/* Public & Companion Endpoints for Retail & Marketing */}
        <Route path="/book/:slug" element={<PublicBookingPage />} />
        <Route path="/customer-portal/:token" element={<CustomerCollaborationPortal />} />
        <Route
          path="/request-demo"
          element={
            <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F0F4FA", padding: 20 }}>
              <PublicLeadForm />
            </div>
          }
        />
        <Route path="/feedback/:token" element={<PublicFeedbackPage />} />
        <Route path="/verify-product" element={<ProductVerifyPage />} />
        <Route path="/self-order" element={<RequireAuth><POSTerminal isSelfOrderMode={true} /></RequireAuth>} />

        {/* Authenticated BizCore Workspace */}
        <Route element={<AuthenticatedLayout />}>
          <Route path="/all-menus" element={<Protected pageKey="all-menus"><AllMenusLauncher /></Protected>} />
          <Route path="/dashboard" element={<Protected pageKey="dashboard"><Dashboard /></Protected>} />

          {/* Enterprise Sales */}
          <Route path="/leads" element={<Protected pageKey="leads"><Leads /></Protected>} />
          <Route path="/deals" element={<Protected pageKey="deals"><Deals /></Protected>} />
          <Route path="/deals/create-sales-order" element={<Protected pageKey="create-sales-order"><CreateSalesOrder /></Protected>} />
          <Route path="/deals/create-bant" element={<Protected pageKey="create-bant"><CreateBant /></Protected>} />
          <Route path="/pipeline" element={<Protected pageKey="pipeline"><PipelineSetup /></Protected>} />
          <Route path="/deal-pipeline" element={<Protected pageKey="deal-pipeline"><DealPipeline /></Protected>} />
          <Route path="/contact" element={<Protected pageKey="contact"><Contact /></Protected>} />
          <Route path="/company" element={<Protected pageKey="company"><Company /></Protected>} />
          <Route path="/product" element={<Protected pageKey="product"><Product /></Protected>} />
          <Route path="/sku-master" element={<Navigate to="/product?tab=30" replace />} />
          <Route path="/quotes" element={<Protected pageKey="quotes"><Quotes /></Protected>} />
          <Route path="/salesorder" element={<Protected pageKey="salesorder"><SalesOrder /></Protected>} />
          <Route path="/b2b-return-order" element={<Protected pageKey="b2b-return-order"><B2BReturnOrder /></Protected>} />
          <Route path="/dealer" element={<Protected pageKey="dealer"><Dealer /></Protected>} />
          <Route path="/partner-store" element={<Protected pageKey="partner-store"><PartnerStoreMaster /></Protected>} />
          <Route path="/documents" element={<Protected pageKey="documents"><Documents /></Protected>} />
          <Route path="/calls" element={<Protected pageKey="calls"><Calls /></Protected>} />
          <Route path="/meetings" element={<Protected pageKey="meetings"><Meetings /></Protected>} />
          <Route path="/tasks" element={<Protected pageKey="tasks"><Tasks /></Protected>} />

          {/* Retail Sales */}
          <Route path="/customer-360" element={<Protected pageKey="customer-360"><Customer360 /></Protected>} />
          <Route path="/household" element={<Protected pageKey="household"><HouseholdMaster /></Protected>} />
          <Route path="/loyalty" element={<Protected pageKey="loyalty"><LoyaltyProgram /></Protected>} />
          <Route path="/offers" element={<Protected pageKey="offers"><OffersCoupons /></Protected>} />
          <Route path="/price-list" element={<Protected pageKey="price-list"><PriceList /></Protected>} />
          <Route path="/cart" element={<Protected pageKey="cart"><CartManagement /></Protected>} />
          <Route path="/pos" element={<Protected pageKey="pos"><POSTerminal /></Protected>} />
          <Route path="/pos/app-master" element={<Protected pageKey="pos"><POSAppMasterPage /></Protected>} />
          <Route path="/returns" element={<Protected pageKey="returns"><ReturnsExchanges /></Protected>} />
          <Route path="/complaint" element={<Protected pageKey="complaint"><ComplaintTicket /></Protected>} />
          <Route path="/appointment" element={<Protected pageKey="appointment"><AppointmentManagement /></Protected>} />
          <Route path="/fees" element={<Protected pageKey="fees"><FeesManagement /></Protected>} />

          {/* Marketing */}
          <Route path="/lead-scoring" element={<Protected pageKey="lead-scoring"><LeadScoring /></Protected>} />
          <Route path="/lead-collaboration" element={<LeadCollaborationManager />} />
          <Route path="/lead-scraping" element={<Protected pageKey="lead-scraping"><LeadScraping /></Protected>} />
          <Route path="/databank" element={<Protected pageKey="lead-scraping"><DataBankList /></Protected>} />
          <Route path="/databank/:id" element={<Protected pageKey="lead-scraping"><DataBankDetails /></Protected>} />
          <Route path="/databank/:id/document/:documentId" element={<Protected pageKey="lead-scraping"><CompanyDetails /></Protected>} />
          <Route path="/form-keys" element={<Protected pageKey="form-keys"><FormKeysPage /></Protected>} />
          <Route path="/lead-source" element={<Protected pageKey="lead-source"><LeadSourceMaster /></Protected>} />
          <Route path="/campaign" element={<Protected pageKey="campaign"><Campaign /></Protected>} />
          <Route path="/video-meeting" element={<Protected pageKey="video-meeting"><VideoMeeting /></Protected>} />
          <Route path="/whatsapp" element={<Protected pageKey="whatsapp"><WhatsAppOperations /></Protected>} />
          <Route path="/email-sequence" element={<Protected pageKey="email-sequence"><EmailSequence /></Protected>} />
          <Route path="/internationalization" element={<Protected pageKey="internationalization"><Internationalization /></Protected>} />
          <Route path="/marketing-crm" element={<Protected pageKey="marketing-crm"><MarketingCRMTerminal /></Protected>} />

          {/* Core Setup & Admin */}
          <Route path="/users" element={<Protected pageKey="users"><Users /></Protected>} />
          <Route path="/users/new" element={<Protected pageKey="users"><UserFormPage /></Protected>} />
          <Route path="/users/edit/:userId" element={<Protected pageKey="users"><UserFormPage /></Protected>} />
          <Route path="/business-unit" element={<Protected pageKey="business-unit"><BusinessUnit /></Protected>} />
          <Route path="/department" element={<Protected pageKey="department"><Department /></Protected>} />
          <Route path="/departments" element={<Protected pageKey="departments"><Department /></Protected>} />
          <Route path="/customers" element={<Protected pageKey="customers"><Customers /></Protected>} />
          <Route path="/geography" element={<Protected pageKey="geography"><GeographyMaster /></Protected>} />
          <Route path="/master" element={<Protected pageKey="master"><OrgSetup /></Protected>} />
          <Route path="/org-setup" element={<Protected pageKey="org-setup"><OrgSetup /></Protected>} />
          <Route path="/system-settings" element={<Protected pageKey="system-settings"><SystemSettings /></Protected>} />
          <Route path="/currency-settings" element={<Protected pageKey="currency-settings"><CurrencySettings /></Protected>} />
          <Route path="/settings/currency" element={<Protected pageKey="currency-settings"><CurrencySettings /></Protected>} />
          <Route path="/timezone-settings" element={<Protected pageKey="timezone-settings"><TimeZoneSettingsPage /></Protected>} />
          <Route path="/templates" element={<Protected pageKey="templates"><Templates /></Protected>} />
          <Route path="/dynamic-form-extension" element={<Protected pageKey="dynamic-form-extension"><DynamicFormExtensionPage /></Protected>} />
          <Route path="/dynamic-forms" element={<Navigate to="/dynamic-form-extension" replace />} />
          <Route path="/ai-rule-engine" element={<Protected pageKey="ai-rule-engine"><AIRuleEngine /></Protected>} />
          <Route path="/security/ai-rule-engine" element={<Protected pageKey="ai-rule-engine"><AIRuleEngine /></Protected>} />
          <Route path="/rule-engine" element={<Protected pageKey="rule-engine"><RuleEngine /></Protected>} />
          <Route path="/api-gateway" element={<Protected pageKey="api-gateway"><ApiGateway /></Protected>} />
          <Route path="/security/api-gateway" element={<Protected pageKey="api-gateway"><ApiGateway /></Protected>} />
          <Route path="/webhook" element={<Protected pageKey="webhook"><Webhook /></Protected>} />
          <Route path="/security/webhook" element={<Protected pageKey="webhook"><Webhook /></Protected>} />
          <Route path="/document-sequence" element={<Protected pageKey="document-sequence"><DocumentSequence /></Protected>} />
          <Route path="/security/document-sequence" element={<Protected pageKey="document-sequence"><DocumentSequence /></Protected>} />
          <Route path="/menu-maintenance" element={<Navigate to="/menu-access-control" replace />} />
          <Route path="/security/menu-maintenance" element={<Navigate to="/menu-access-control" replace />} />
          <Route path="/menu-setup" element={<Navigate to="/menu-access-control" replace />} />
          <Route path="/security/menu-access-control" element={<AdminOrSuperAdminProtected><MenuAccessControl /></AdminOrSuperAdminProtected>} />
          <Route path="/menu-access-control" element={<AdminOrSuperAdminProtected><MenuAccessControl /></AdminOrSuperAdminProtected>} />
          <Route path="/approval-hierarchy" element={<Protected pageKey="approval-hierarchy"><ApprovalHierarchy /></Protected>} />
          <Route path="/role-master" element={<Protected pageKey="role-master"><RoleMaster /></Protected>} />
          <Route path="/level-master" element={<Protected pageKey="level-master"><LevelMaster /></Protected>} />
          <Route path="/upload-management" element={<Protected pageKey="upload-management"><UploadManagement /></Protected>} />
          <Route path="/calendar-rules" element={<Protected pageKey="calendar-rules"><CalendarRules /></Protected>} />
          <Route path="/alerts" element={<Protected pageKey="alerts"><Alerts /></Protected>} />
          <Route path="/partner-portal" element={<Protected pageKey="partner-portal"><PartnerPortal /></Protected>} />
          <Route path="/invoice-label-template" element={<Protected pageKey="invoice-label-template"><InvoiceLabelTemplatePage /></Protected>} />
          <Route path="/setup/invoice-label-template" element={<Protected pageKey="invoice-label-template"><InvoiceLabelTemplatePage /></Protected>} />
          <Route path="/lead-deal-template" element={<Protected pageKey="lead-deal-template"><LeadDealTemplatePage /></Protected>} />
          <Route path="/setup/lead-deal-template" element={<Protected pageKey="lead-deal-template"><LeadDealTemplatePage /></Protected>} />
          <Route path="/mfg-type-master" element={<Protected pageKey="mfg-type-master"><MfgTypeMasterPage /></Protected>} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </React.Suspense>
  );
}
