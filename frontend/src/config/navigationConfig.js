import React from "react";

// Icons
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import StoreMallDirectoryIcon from "@mui/icons-material/StoreMallDirectory";
import RecordVoiceOverIcon from "@mui/icons-material/RecordVoiceOver";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PersonIcon from "@mui/icons-material/Person";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import BusinessIcon from "@mui/icons-material/Business";
import ContactsIcon from "@mui/icons-material/Contacts";
import DescriptionIcon from "@mui/icons-material/Description";
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import CampaignIcon from "@mui/icons-material/Campaign";
import StorefrontIcon from "@mui/icons-material/Storefront";
import LoyaltyIcon from "@mui/icons-material/Loyalty";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import GroupIcon from "@mui/icons-material/Group";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import PriceChangeIcon from "@mui/icons-material/PriceChange";
import EventIcon from "@mui/icons-material/Event";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import ListAltIcon from "@mui/icons-material/ListAlt";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import LanguageIcon from "@mui/icons-material/Language";
import LeaderboardIcon from "@mui/icons-material/Leaderboard";
import StorageIcon from "@mui/icons-material/Storage";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import VideoCallIcon from "@mui/icons-material/VideoCall";
import ConnectWithoutContactIcon from "@mui/icons-material/ConnectWithoutContact";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import AltRouteIcon from "@mui/icons-material/AltRoute";
import LayersIcon from "@mui/icons-material/Layers";
import GridViewIcon from "@mui/icons-material/GridView";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import HubIcon from "@mui/icons-material/Hub";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import PsychologyIcon from "@mui/icons-material/Psychology";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import UploadFileIcon from "@mui/icons-material/UploadFile";

// ==============================================================================
// 1. BIZCORE BUSINESS MODULES (3 CORE SUITES)
// ==============================================================================
export const SWITCH_MODULES = [
  {
    id: "enterprise",
    key: "enterprise",
    label: "Enterprise Sales",
    description: "Manage B2B sales pipelines, deals, quotes and customers",
    themeColor: "#2563EB",
    bg: "#EFF6FF",
    border: "#BFDBFE",
    icon: TrendingUpIcon,
    bannerIconBg: "linear-gradient(135deg,#2563eb,#4f46e5)",
  },
  {
    id: "retail",
    key: "retail",
    label: "Retail Sales",
    description: "POS terminal, Customer 360, loyalty, offers and store operations",
    themeColor: "#059669",
    bg: "#ECFDF5",
    border: "#A7F3D0",
    icon: StoreMallDirectoryIcon,
    bannerIconBg: "linear-gradient(135deg,#10b981,#047857)",
  },
  {
    id: "marketing",
    key: "marketing",
    label: "Marketing",
    description: "Campaigns, lead scoring, DataBank, WhatsApp & email outreach",
    themeColor: "#4F46E5",
    bg: "#EEF2FF",
    border: "#C7D2FE",
    icon: RecordVoiceOverIcon,
    bannerIconBg: "linear-gradient(135deg,#4f46e5,#0891b2)",
  },
];

// Map organization type string from backend/localStorage to BizCore module keys
export const ORG_TYPE_TO_MODULE = {
  B2B: "enterprise",
  b2b: "enterprise",
  "Enterprise Sales": "enterprise",
  "enterprise sales": "enterprise",
  Enterprise: "enterprise",
  enterprise: "enterprise",
  B2C: "retail",
  b2c: "retail",
  "Retail Sales": "retail",
  "retail sales": "retail",
  Retail: "retail",
  retail: "retail",
  Marketing: "marketing",
  marketing: "marketing",
};

// ==============================================================================
// 2. DATA-DRIVEN MODULE MENUS CONFIGURATION
// ==============================================================================
export const MODULE_MENUS = {
  // ── ENTERPRISE SALES ────────────────────────────────────────────────────────
  enterprise: {
    id: "enterprise",
    title: "Enterprise Sales",
    description: "Manage B2B sales pipeline, accounts, quotes and orders",
    icon: TrendingUpIcon,
    themeColor: "#2563EB",
    bg: "#EFF6FF",
    menus: [
      { id: "ent-dashboard", name: "Dashboard", route: "/dashboard", icon: DashboardIcon, color: "#2563EB", bg: "#EFF6FF" },
      { id: "ent-leads", name: "Leads", route: "/leads", icon: PersonIcon, color: "#4F46E5", bg: "#EEF2FF" },
      { id: "ent-deals", name: "Deals", route: "/deals", icon: MonetizationOnIcon, color: "#059669", bg: "#ECFDF5" },
      { id: "ent-contacts", name: "Contacts", route: "/contact", icon: ContactsIcon, color: "#0891B2", bg: "#ECFEFF" },
      { id: "ent-companies", name: "Companies", route: "/company", icon: BusinessIcon, color: "#0284C7", bg: "#F0F9FF" },
      { id: "ent-products", name: "Products", route: "/product", icon: Inventory2Icon, color: "#D97706", bg: "#FFFBEB" },
      { id: "ent-quotes", name: "Quotes", route: "/quotes", icon: RequestQuoteIcon, color: "#EA580C", bg: "#FFF7ED" },
      { id: "ent-orders", name: "Sales Order", route: "/salesorder", icon: ShoppingCartIcon, color: "#6366F1", bg: "#EEF2FF" },
      { id: "ent-return-order", name: "Return Order", route: "/b2b-return-order", icon: AssignmentReturnIcon, color: "#E11D48", bg: "#FFF1F2" },
      { id: "ent-dealer", name: "Store / Dealer", route: "/dealer", icon: StorefrontIcon, color: "#059669", bg: "#ECFDF5" },
      { id: "ent-partner-store", name: "Partner Store", route: "/partner-store", icon: StoreMallDirectoryIcon, color: "#0284C7", bg: "#F0F9FF" },
      { id: "ent-document-repo", name: "Document Repo", route: "/documents", icon: FolderOpenIcon, color: "#7C3AED", bg: "#FAF5FF" },
    ],
  },

  // ── RETAIL SALES ────────────────────────────────────────────────────────────
  retail: {
    id: "retail",
    title: "Retail Sales",
    description: "POS, customer 360, store operations and retail management",
    icon: StoreMallDirectoryIcon,
    themeColor: "#059669",
    bg: "#ECFDF5",
    menus: [
      { id: "ret-c360", name: "Customer 360", route: "/customer-360", icon: DashboardIcon, color: "#059669", bg: "#ECFDF5" },
      { id: "ret-household", name: "Household", route: "/household", icon: GroupIcon, color: "#0D9488", bg: "#F0FDFA" },
      { id: "ret-loyalty", name: "Loyalty Program", route: "/loyalty", icon: LoyaltyIcon, color: "#D97706", bg: "#FFFBEB" },
      { id: "ret-offers", name: "Offers & Coupons", route: "/offers", icon: LocalOfferIcon, color: "#EA580C", bg: "#FFF7ED" },
      { id: "ret-pricelist", name: "Price List", route: "/price-list", icon: PriceChangeIcon, color: "#4F46E5", bg: "#EEF2FF" },
      { id: "ret-cart", name: "Cart Management", route: "/cart", icon: ShoppingCartIcon, color: "#0284C7", bg: "#F0F9FF" },
      { id: "ret-pos", name: "POS Terminal", route: "/pos", icon: PointOfSaleIcon, color: "#059669", bg: "#ECFDF5" },
      { id: "ret-returns", name: "Returns", route: "/returns", icon: AssignmentReturnIcon, color: "#E11D48", bg: "#FFF1F2" },
      { id: "ret-complaints", name: "Complaints", route: "/complaint", icon: SupportAgentIcon, color: "#DC2626", bg: "#FEF2F2" },
      { id: "ret-appointments", name: "Appointments", route: "/appointment", icon: EventIcon, color: "#7C3AED", bg: "#FAF5FF" },
      { id: "ret-fees", name: "Fees & Franchise", route: "/fees", icon: CurrencyRupeeIcon, color: "#2563EB", bg: "#EFF6FF" },
    ],
  },

  // ── MARKETING ───────────────────────────────────────────────────────────────
  marketing: {
    id: "marketing",
    title: "Marketing",
    description: "Campaigns, email outreach, WhatsApp, DataBank and lead intelligence",
    icon: RecordVoiceOverIcon,
    themeColor: "#4F46E5",
    bg: "#EEF2FF",
    menus: [
      { id: "mkt-leads", name: "Leads", route: "/leads", icon: PersonIcon, color: "#4F46E5", bg: "#EEF2FF" },
      { id: "mkt-leadscore", name: "Lead Scoring", route: "/lead-scoring", icon: LeaderboardIcon, color: "#2563EB", bg: "#EFF6FF" },
      { id: "mkt-leadcollab", name: "Lead Collaboration", route: "/lead-collaboration", icon: ConnectWithoutContactIcon, color: "#059669", bg: "#ECFDF5" },
      { id: "mkt-leadscraping", name: "Lead Scraping", route: "/lead-scraping", icon: TravelExploreIcon, color: "#EA580C", bg: "#FFF7ED" },
      { id: "mkt-databank", name: "DataBank", route: "/databank", icon: StorageIcon, color: "#0284C7", bg: "#F0F9FF" },
      { id: "mkt-campaigns", name: "Campaigns", route: "/campaign", icon: CampaignIcon, color: "#EC4899", bg: "#FDF2F8" },
      { id: "mkt-video", name: "Video Meeting", route: "/video-meeting", icon: VideoCallIcon, color: "#0D9488", bg: "#F0FDFA" },
      { id: "mkt-whatsapp", name: "WhatsApp Ops", route: "/whatsapp", icon: WhatsAppIcon, color: "#16A34A", bg: "#F0FDF4" },
      { id: "mkt-email", name: "Email Sequences", route: "/email-sequence", icon: MarkEmailReadIcon, color: "#6366F1", bg: "#EEF2FF" },
      { id: "mkt-i18n", name: "Internationalization", route: "/internationalization", icon: LanguageIcon, color: "#0891B2", bg: "#ECFEFF" },
    ],
  },
};

// ==============================================================================
// 3. PAGE-SPECIFIC SIDEBAR MENUS
// ==============================================================================
export const PAGE_SPECIFIC_MENUS = {
  // ── PRODUCT PIM PLATFORM ───────────────────────────────────────────────────
  product: {
    menuId: "product",
    menuLabel: "Products",
    subLabel: "Enterprise PIM Platform",
    moduleId: "enterprise",
    icon: Inventory2Icon,
    groups: [
      {
        group: "IMPORT",
        items: [
          { key: "0", name: "Bulk Upload", route: "/product?tab=0", icon: UploadFileIcon, color: "#BE123C", bg: "#FFF1F2" },
        ],
      },
      {
        group: "CATALOG",
        items: [
          { key: "2", name: "Products", route: "/product?tab=2", icon: Inventory2Icon, color: "#2563EB", bg: "#EFF6FF" },
          { key: "30", name: "SKU", route: "/product?tab=30", icon: FactCheckIcon, color: "#0D9488", bg: "#F0FDFA" },
          { key: "3", name: "Categories", route: "/product?tab=3", icon: LayersIcon, color: "#7C3AED", bg: "#FAF5FF" },
          { key: "5", name: "Brands", route: "/product?tab=5", icon: LocalOfferIcon, color: "#0D9488", bg: "#F0FDFA" },
          { key: "6", name: "Product Family", route: "/product?tab=6", icon: GridViewIcon, color: "#EA580C", bg: "#FFF7ED" },
        ],
      },
      {
        group: "B2B ENTERPRISE",
        items: [
          { key: "10", name: "B2B Config", route: "/product?tab=10", icon: BusinessIcon, color: "#C2410C", bg: "#FFF7ED" },
          { key: "11", name: "Business Segment", route: "/product?tab=11", icon: BusinessIcon, color: "#0284C7", bg: "#F0F9FF" },
          { key: "12", name: "Industry Vertical", route: "/product?tab=12", icon: AltRouteIcon, color: "#059669", bg: "#ECFDF5" },
          { key: "13", name: "SLA Tier", route: "/product?tab=13", icon: CalendarMonthIcon, color: "#4F46E5", bg: "#EEF2FF" },
          { key: "14", name: "Compliance", route: "/product?tab=14", icon: CheckCircleIcon, color: "#16A34A", bg: "#F0FDF4" },
        ],
      },
      {
        group: "B2C RETAIL",
        items: [
          { key: "16", name: "Features", route: "/product?tab=16", icon: AutoAwesomeIcon, color: "#D97706", bg: "#FFFBEB" },
          { key: "17", name: "Plans", route: "/product?tab=17", icon: DescriptionIcon, color: "#7C3AED", bg: "#FAF5FF" },
          { key: "18", name: "Tags", route: "/product?tab=18", icon: LocalOfferIcon, color: "#2563EB", bg: "#EFF6FF" },
          { key: "19", name: "Tag Mapping", route: "/product?tab=19", icon: HubIcon, color: "#0891B2", bg: "#ECFEFF" },
          { key: "20", name: "Relationships", route: "/product?tab=20", icon: CompareArrowsIcon, color: "#E11D48", bg: "#FFF1F2" },
        ],
      },
      {
        group: "INTELLIGENCE",
        items: [
          { key: "27", name: "AI Engine", route: "/product?tab=27", icon: PsychologyIcon, color: "#7C3AED", bg: "#FAF5FF" },
        ],
      },
      {
        group: "QR & LABELS",
        items: [
          { key: "29", name: "QR Center", route: "/product?tab=29", icon: QrCode2Icon, color: "#4F46E5", bg: "#EEF2FF" },
        ],
      },
    ],
  },

  // ── ENTERPRISE SALES SINGLE MENUS ──────────────────────────────────────────
  "enterprise-dashboard": {
    menuId: "enterprise-dashboard",
    menuLabel: "Dashboard",
    subLabel: "Enterprise Sales Overview",
    moduleId: "enterprise",
    icon: DashboardIcon,
    items: [
      { key: "dashboard", name: "Dashboard", route: "/dashboard", icon: DashboardIcon, color: "#2563EB", bg: "#EFF6FF" },
    ],
  },
  leads: {
    menuId: "leads",
    menuLabel: "Leads",
    subLabel: "CRM Leads & Pipeline",
    moduleId: "enterprise",
    icon: PersonIcon,
    items: [
      { key: "leads", name: "Leads", route: "/leads", icon: PersonIcon, color: "#4F46E5", bg: "#EEF2FF" },
    ],
  },
  deals: {
    menuId: "deals",
    menuLabel: "Deals",
    subLabel: "Deal Pipeline & Forecasting",
    moduleId: "enterprise",
    icon: MonetizationOnIcon,
    items: [
      { key: "deals", name: "Deals", route: "/deals", icon: MonetizationOnIcon, color: "#059669", bg: "#ECFDF5" },
    ],
  },
  contact: {
    menuId: "contact",
    menuLabel: "Contacts",
    subLabel: "Customer & Prospect Contacts",
    moduleId: "enterprise",
    icon: ContactsIcon,
    items: [
      { key: "contact", name: "Contacts", route: "/contact", icon: ContactsIcon, color: "#0891B2", bg: "#ECFEFF" },
    ],
  },
  company: {
    menuId: "company",
    menuLabel: "Companies",
    subLabel: "Corporate Accounts & Orgs",
    moduleId: "enterprise",
    icon: BusinessIcon,
    items: [
      { key: "company", name: "Companies", route: "/company", icon: BusinessIcon, color: "#0284C7", bg: "#F0F9FF" },
    ],
  },
  quotes: {
    menuId: "quotes",
    menuLabel: "Quotes",
    subLabel: "Commercial Quotations",
    moduleId: "enterprise",
    icon: RequestQuoteIcon,
    items: [
      { key: "quotes", name: "Quotes", route: "/quotes", icon: RequestQuoteIcon, color: "#EA580C", bg: "#FFF7ED" },
    ],
  },
  salesorder: {
    menuId: "salesorder",
    menuLabel: "Sales Order",
    subLabel: "B2B Sales Orders & Fulfillment",
    moduleId: "enterprise",
    icon: ShoppingCartIcon,
    items: [
      { key: "salesorder", name: "Sales Order", route: "/salesorder", icon: ShoppingCartIcon, color: "#6366F1", bg: "#EEF2FF" },
    ],
  },
  "b2b-return-order": {
    menuId: "b2b-return-order",
    menuLabel: "Return Order",
    subLabel: "B2B Returns & RMA",
    moduleId: "enterprise",
    icon: AssignmentReturnIcon,
    items: [
      { key: "b2b-return-order", name: "Return Order", route: "/b2b-return-order", icon: AssignmentReturnIcon, color: "#E11D48", bg: "#FFF1F2" },
    ],
  },
  dealer: {
    menuId: "dealer",
    menuLabel: "Store / Dealer",
    subLabel: "Dealer Management",
    moduleId: "enterprise",
    icon: StorefrontIcon,
    items: [
      { key: "dealer", name: "Store / Dealer", route: "/dealer", icon: StorefrontIcon, color: "#059669", bg: "#ECFDF5" },
    ],
  },
  "partner-store": {
    menuId: "partner-store",
    menuLabel: "Partner Store",
    subLabel: "Franchise & Partner Stores",
    moduleId: "enterprise",
    icon: StoreMallDirectoryIcon,
    items: [
      { key: "partner-store", name: "Partner Store", route: "/partner-store", icon: StoreMallDirectoryIcon, color: "#0284C7", bg: "#F0F9FF" },
    ],
  },
  documents: {
    menuId: "documents",
    menuLabel: "Document Repo",
    subLabel: "Enterprise File Repository",
    moduleId: "enterprise",
    icon: FolderOpenIcon,
    items: [
      { key: "documents", name: "Document Repo", route: "/documents", icon: FolderOpenIcon, color: "#7C3AED", bg: "#FAF5FF" },
    ],
  },

  // ── MARKETING SINGLE MENUS ──────────────────────────────────────────────────
  "lead-scoring": {
    menuId: "lead-scoring",
    menuLabel: "Lead Scoring",
    subLabel: "Propensity & Qualification",
    moduleId: "marketing",
    icon: LeaderboardIcon,
    items: [
      { key: "lead-scoring", name: "Lead Scoring", route: "/lead-scoring", icon: LeaderboardIcon, color: "#2563EB", bg: "#EFF6FF" },
    ],
  },
  "lead-collaboration": {
    menuId: "lead-collaboration",
    menuLabel: "Lead Collaboration",
    subLabel: "Team Notes & Activity Sharing",
    moduleId: "marketing",
    icon: ConnectWithoutContactIcon,
    items: [
      { key: "lead-collaboration", name: "Lead Collaboration", route: "/lead-collaboration", icon: ConnectWithoutContactIcon, color: "#059669", bg: "#ECFDF5" },
    ],
  },
  "lead-scraping": {
    menuId: "lead-scraping",
    menuLabel: "Lead Scraping",
    subLabel: "Web Intelligence & Ingestion",
    moduleId: "marketing",
    icon: TravelExploreIcon,
    items: [
      { key: "lead-scraping", name: "Lead Scraping", route: "/lead-scraping", icon: TravelExploreIcon, color: "#EA580C", bg: "#FFF7ED" },
    ],
  },
  databank: {
    menuId: "databank",
    menuLabel: "DataBank",
    subLabel: "B2B Data Records & Cleanse",
    moduleId: "marketing",
    icon: StorageIcon,
    items: [
      { key: "databank", name: "DataBank", route: "/databank", icon: StorageIcon, color: "#0284C7", bg: "#F0F9FF" },
    ],
  },
  campaign: {
    menuId: "campaign",
    menuLabel: "Campaigns",
    subLabel: "Multi-Channel Marketing",
    moduleId: "marketing",
    icon: CampaignIcon,
    items: [
      { key: "campaign", name: "Campaigns", route: "/campaign", icon: CampaignIcon, color: "#EC4899", bg: "#FDF2F8" },
    ],
  },
  "video-meeting": {
    menuId: "video-meeting",
    menuLabel: "Video Meeting",
    subLabel: "Virtual Calls & Rooms",
    moduleId: "marketing",
    icon: VideoCallIcon,
    items: [
      { key: "video-meeting", name: "Video Meeting", route: "/video-meeting", icon: VideoCallIcon, color: "#0D9488", bg: "#F0FDFA" },
    ],
  },
  whatsapp: {
    menuId: "whatsapp",
    menuLabel: "WhatsApp Ops",
    subLabel: "Chat Broadcasting & Templates",
    moduleId: "marketing",
    icon: WhatsAppIcon,
    items: [
      { key: "whatsapp", name: "WhatsApp Ops", route: "/whatsapp", icon: WhatsAppIcon, color: "#16A34A", bg: "#F0FDF4" },
    ],
  },
  "email-sequence": {
    menuId: "email-sequence",
    menuLabel: "Email Sequences",
    subLabel: "Automated Drip Cadences",
    moduleId: "marketing",
    icon: MarkEmailReadIcon,
    items: [
      { key: "email-sequence", name: "Email Sequences", route: "/email-sequence", icon: MarkEmailReadIcon, color: "#6366F1", bg: "#EEF2FF" },
    ],
  },
  internationalization: {
    menuId: "internationalization",
    menuLabel: "Internationalization",
    subLabel: "Locales, Currency & Languages",
    moduleId: "marketing",
    icon: LanguageIcon,
    items: [
      { key: "internationalization", name: "Internationalization", route: "/internationalization", icon: LanguageIcon, color: "#0891B2", bg: "#ECFEFF" },
    ],
  },

  // ── RETAIL SALES SINGLE MENUS ───────────────────────────────────────────────
  "customer-360": {
    menuId: "customer-360",
    menuLabel: "Customer 360",
    subLabel: "Complete Customer Profile",
    moduleId: "retail",
    icon: DashboardIcon,
    items: [
      { key: "customer-360", name: "Customer 360", route: "/customer-360", icon: DashboardIcon, color: "#059669", bg: "#ECFDF5" },
    ],
  },
  household: {
    menuId: "household",
    menuLabel: "Household",
    subLabel: "Family Accounts & Grouping",
    moduleId: "retail",
    icon: GroupIcon,
    items: [
      { key: "household", name: "Household", route: "/household", icon: GroupIcon, color: "#0D9488", bg: "#F0FDFA" },
    ],
  },
  loyalty: {
    menuId: "loyalty",
    menuLabel: "Loyalty Program",
    subLabel: "Points, Tiers & Rewards",
    moduleId: "retail",
    icon: LoyaltyIcon,
    items: [
      { key: "loyalty", name: "Loyalty Program", route: "/loyalty", icon: LoyaltyIcon, color: "#D97706", bg: "#FFFBEB" },
    ],
  },
  offers: {
    menuId: "offers",
    menuLabel: "Offers & Coupons",
    subLabel: "Discounts & Promo Codes",
    moduleId: "retail",
    icon: LocalOfferIcon,
    items: [
      { key: "offers", name: "Offers & Coupons", route: "/offers", icon: LocalOfferIcon, color: "#EA580C", bg: "#FFF7ED" },
    ],
  },
  "price-list": {
    menuId: "price-list",
    menuLabel: "Price List",
    subLabel: "Retail & Wholesale Pricing",
    moduleId: "retail",
    icon: PriceChangeIcon,
    items: [
      { key: "price-list", name: "Price List", route: "/price-list", icon: PriceChangeIcon, color: "#4F46E5", bg: "#EEF2FF" },
    ],
  },
  cart: {
    menuId: "cart",
    menuLabel: "Cart Management",
    subLabel: "Active Carts & Abandonment",
    moduleId: "retail",
    icon: ShoppingCartIcon,
    items: [
      { key: "cart", name: "Cart Management", route: "/cart", icon: ShoppingCartIcon, color: "#0284C7", bg: "#F0F9FF" },
    ],
  },
  pos: {
    menuId: "pos",
    menuLabel: "POS Terminal",
    subLabel: "Point of Sale Cash Register",
    moduleId: "retail",
    icon: PointOfSaleIcon,
    items: [
      { key: "pos", name: "POS Terminal", route: "/pos", icon: PointOfSaleIcon, color: "#059669", bg: "#ECFDF5" },
    ],
  },
  returns: {
    menuId: "returns",
    menuLabel: "Returns",
    subLabel: "Retail Order Returns & Refunds",
    moduleId: "retail",
    icon: AssignmentReturnIcon,
    items: [
      { key: "returns", name: "Returns", route: "/returns", icon: AssignmentReturnIcon, color: "#E11D48", bg: "#FFF1F2" },
    ],
  },
  complaint: {
    menuId: "complaint",
    menuLabel: "Complaints",
    subLabel: "Customer Support & Grievances",
    moduleId: "retail",
    icon: SupportAgentIcon,
    items: [
      { key: "complaint", name: "Complaints", route: "/complaint", icon: SupportAgentIcon, color: "#DC2626", bg: "#FEF2F2" },
    ],
  },
  appointment: {
    menuId: "appointment",
    menuLabel: "Appointments",
    subLabel: "In-Store & Consultation Bookings",
    moduleId: "retail",
    icon: EventIcon,
    items: [
      { key: "appointment", name: "Appointments", route: "/appointment", icon: EventIcon, color: "#7C3AED", bg: "#FAF5FF" },
    ],
  },
  fees: {
    menuId: "fees",
    menuLabel: "Fees & Franchise",
    subLabel: "Franchise Royalty & Fee Ledger",
    moduleId: "retail",
    icon: CurrencyRupeeIcon,
    items: [
      { key: "fees", name: "Fees & Franchise", route: "/fees", icon: CurrencyRupeeIcon, color: "#2563EB", bg: "#EFF6FF" },
    ],
  },
};
