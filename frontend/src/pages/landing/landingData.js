// Structured BizCore product capability metadata for the editorial landing page.
// Zero hardcoded business records, mock orders, or sample tenant metrics.

export const LANDING_NAV_ITEMS = [
  { id: "platform", label: "Platform" },
  { id: "capabilities", label: "Capabilities" },
  { id: "orchestration", label: "Orchestration" },
  { id: "workspace", label: "Workspace" },
  { id: "portals", label: "Portals" },
  { id: "faq", label: "FAQ" },
];

export const HERO_MODE_PILLS = [
  {
    id: "enterprise",
    label: "Enterprise Sales",
    color: "#059669",
    bg: "#ECFDF5",
    prompt: "Qualify B2B leads with BANT scoring, move pipeline deals and issue approved quotes",
  },
  {
    id: "retail",
    label: "Retail & POS",
    color: "#0891B2",
    bg: "#ECFEFF",
    prompt: "Launch retail POS checkout, apply store loyalty offers and inspect Customer 360 history",
  },
  {
    id: "marketing",
    label: "Marketing Ops",
    color: "#4F46E5",
    bg: "#EEF2FF",
    prompt: "Enrich DataBank audiences, run multi-step email sequences and engage via WhatsApp Hub",
  },
  {
    id: "platform",
    label: "RBAC & AI",
    color: "#0D9488",
    bg: "#F0FDFA",
    prompt: "Configure role-based menu governance, approval hierarchies and Ask BizCore AI co-pilot",
  },
];

export const ECOSYSTEM_STRIP = [
  { id: "enterprise", label: "Enterprise Sales & Pipeline", color: "#059669", bg: "#ECFDF5" },
  { id: "quotes", label: "B2B Quotes & Sales Orders", color: "#0891B2", bg: "#ECFEFF" },
  { id: "retail", label: "Retail POS & Self-Order", color: "#4F46E5", bg: "#EEF2FF" },
  { id: "customer", label: "Customer 360 & Loyalty", color: "#0D9488", bg: "#F0FDFA" },
  { id: "marketing", label: "Marketing & Email Sequences", color: "#0284C7", bg: "#F0F9FF" },
  { id: "governance", label: "RBAC, Rules & BizCore AI", color: "#047857", bg: "#ECFDF5" },
];

export const SUITE_CATEGORIES = [
  { id: "all", label: "All Suites" },
  { id: "enterprise", label: "Enterprise Sales" },
  { id: "retail", label: "Retail Sales" },
  { id: "marketing", label: "Marketing" },
  { id: "platform", label: "Platform & Governance" },
];

export const BIZCORE_SUITES = [
  {
    id: "enterprise-sales",
    category: "enterprise",
    name: "Enterprise Sales & Pipeline",
    tag: "Enterprise Core",
    color: "#059669",
    bg: "#ECFDF5",
    border: "#A7F3D0",
    summary:
      "Lead capture, BANT qualification, Kanban deal pipelines, activities, calls, and revenue forecasting.",
    capabilities: ["Lead Scoring", "Deal Pipeline", "BANT Forms", "Activity Tracking"],
  },
  {
    id: "quotes-sales-orders",
    category: "enterprise",
    name: "Quotations & Sales Orders",
    tag: "Quote to Order",
    color: "#0891B2",
    bg: "#ECFEFF",
    border: "#A5F3FC",
    summary:
      "Build multi-line B2B quotes with dynamic pricing, partner billing, approval hierarchies, and sales order conversion.",
    capabilities: ["B2B Quotations", "Sales Orders", "Approval Chains", "Partner Billing"],
  },
  {
    id: "retail-pos-kiosk",
    category: "retail",
    name: "POS Terminal & Self-Order",
    tag: "Retail Checkout",
    color: "#4F46E5",
    bg: "#EEF2FF",
    border: "#C7D2FE",
    summary:
      "Fast counter POS billing, customer-facing self-order kiosks, product barcode lookup, and instant receipts.",
    capabilities: ["POS Terminal", "Self-Order Kiosk", "Barcode Checkout", "Store Invoices"],
  },
  {
    id: "customer-360-loyalty",
    category: "retail",
    name: "Customer 360 & Offers",
    tag: "Retention",
    color: "#0D9488",
    bg: "#F0FDFA",
    border: "#99F6E4",
    summary:
      "Unified shopper and account timeline paired with price lists, loyalty coupons, product verification, and bookings.",
    capabilities: ["Customer 360", "Offers & Coupons", "Price Lists", "Product Verify"],
  },
  {
    id: "marketing-campaigns",
    category: "marketing",
    name: "Campaigns & Email Sequences",
    tag: "Outreach",
    color: "#0284C7",
    bg: "#F0F9FF",
    border: "#BAE6FD",
    summary:
      "Targeted campaign orchestration, automated drip email sequences, engagement tracking, and public demo capture.",
    capabilities: ["Campaign Studio", "Email Sequences", "Lead Capture Forms", "Conversion Metrics"],
  },
  {
    id: "databank-whatsapp",
    category: "marketing",
    name: "DataBank, Scraping & WhatsApp",
    tag: "Lead Intelligence",
    color: "#6366F1",
    bg: "#EEF2FF",
    border: "#C7D2FE",
    summary:
      "Build targeted prospect datasets with DataBank & Lead Scraping, collaborate with clients, and connect via WhatsApp & Meetings.",
    capabilities: ["DataBank", "Lead Scraping", "WhatsApp Hub", "Video Meetings"],
  },
  {
    id: "rbac-workflow-studio",
    category: "platform",
    name: "RBAC, Approvals & Workflow Studio",
    tag: "Governance",
    color: "#047857",
    bg: "#ECFDF5",
    border: "#A7F3D0",
    summary:
      "Granular menu and role permissions, node-based visual workflow automation, business rule engines, and webhook triggers.",
    capabilities: ["Menu RBAC", "Workflow Studio", "Rule Engine", "Webhooks & APIs"],
  },
  {
    id: "extensions-localization",
    category: "platform",
    name: "Dynamic Forms, GST & Localization",
    tag: "Extensibility",
    color: "#0E7490",
    bg: "#ECFEFF",
    border: "#A5F3FC",
    summary:
      "Custom entity fields via Dynamic Form Extensions alongside 20 languages, multi-currency, timezone, and GST tax engines.",
    capabilities: ["Custom Extensions", "20 Languages", "Multi-Currency", "Tax & GST Engine"],
  },
];

export const SURECRM_SUITES = BIZCORE_SUITES;

export const LEAD_TO_LEDGER_STEPS = [
  {
    step: "01",
    title: "Capture & Enrich",
    module: "Marketing · DataBank · Lead Forms",
    color: "#4F46E5",
    bg: "#EEF2FF",
    summary:
      "Pull prospects from campaigns, DataBank, lead scraping, email sequences, and public demo capture forms.",
  },
  {
    step: "02",
    title: "Qualify & Score",
    module: "Leads · Funnel · Lead Collaboration",
    color: "#059669",
    bg: "#ECFDF5",
    summary:
      "Apply BANT scoring rules, manage follow-up activities, and collaborate transparently through client portals.",
  },
  {
    step: "03",
    title: "Quote & Close B2B Deals",
    module: "Pipeline · Quotes · Sales Orders",
    color: "#0891B2",
    bg: "#ECFEFF",
    summary:
      "Advance Kanban deals through approval hierarchies, issue dynamic price-list quotes, and confirm sales orders.",
  },
  {
    step: "04",
    title: "Checkout & Engage Retail",
    module: "POS · Self-Order · Customer 360",
    color: "#0D9488",
    bg: "#F0FDFA",
    summary:
      "Serve store walk-ins via POS Terminal or Self-Order Kiosks while applying loyalty offers and booking appointments.",
  },
  {
    step: "05",
    title: "Govern & Optimize",
    module: "RBAC · Workflow Studio · BizCore AI",
    color: "#0284C7",
    bg: "#F0F9FF",
    summary:
      "Automate handoffs with rule engines, enforce role permissions, and analyze conversion insights with BizCore AI.",
  },
];

export const WORKSPACE_TABS = [
  {
    id: "enterprise",
    label: "Enterprise Sales",
    modulePath: "BizCore / Enterprise Sales / Pipeline",
    stages: [
      { name: "Lead Scoring & Attribution", progress: "100%", status: "Active" },
      { name: "BANT & Deal Qualification", progress: "84%", status: "In Flow" },
      { name: "Quote & Margin Approvals", progress: "68%", status: "Routing" },
      { name: "Sales Order Conversion", progress: "100%", status: "Synced" },
    ],
    events: [
      { tag: "leads", text: "Lead score updated · assigned to enterprise owner" },
      { tag: "quotes", text: "Price list rules applied · quote approval triggered" },
      { tag: "orders", text: "B2B sales order confirmed · partner billing updated" },
    ],
  },
  {
    id: "retail",
    label: "Retail & POS",
    modulePath: "BizCore / Retail Sales / POS Terminal",
    stages: [
      { name: "Counter & Self-Order Checkout", progress: "100%", status: "Live" },
      { name: "Price Lists & Offers Engine", progress: "92%", status: "Applied" },
      { name: "Customer 360 Timeline", progress: "100%", status: "Synced" },
      { name: "Appointments & Product Verify", progress: "80%", status: "Ready" },
    ],
    events: [
      { tag: "pos", text: "POS bill settled · loyalty offer discount validated" },
      { tag: "c360", text: "Customer 360 purchase history and lifetime value refreshed" },
      { tag: "verify", text: "Product verification QR code active for warranty check" },
    ],
  },
  {
    id: "marketing",
    label: "Marketing Ops",
    modulePath: "BizCore / Marketing / Campaigns & Sequences",
    stages: [
      { name: "DataBank & Lead Scraping", progress: "100%", status: "Indexed" },
      { name: "Automated Email Sequences", progress: "88%", status: "Running" },
      { name: "WhatsApp & Meeting Outreach", progress: "76%", status: "Engaged" },
      { name: "Campaign Funnel Attribution", progress: "100%", status: "Tracked" },
    ],
    events: [
      { tag: "campaign", text: "Drip email step delivered · prospect replied" },
      { tag: "databank", text: "Lead segment enriched · deduplicated cleanly" },
      { tag: "whatsapp", text: "Follow-up template dispatched · meeting link clicked" },
    ],
  },
  {
    id: "governance",
    label: "RBAC & AI",
    modulePath: "BizCore / Platform / Studio & Access",
    stages: [
      { name: "Menu & Role Access Matrix", progress: "100%", status: "Enforced" },
      { name: "Visual Workflow Studio", progress: "100%", status: "Published" },
      { name: "Dynamic Form Extensions", progress: "85%", status: "Active" },
      { name: "Ask BizCore AI Co-Pilot", progress: "100%", status: "Enabled" },
    ],
    events: [
      { tag: "rbac", text: "Menu permissions resolved for organization role" },
      { tag: "workflow", text: "Automated rule evaluation verified · webhook delivered" },
      { tag: "bizcore-ai", text: "BizCore AI context ready across all 3 revenue suites" },
    ],
  },
];

export const ECOSYSTEM_NODES = [
  { id: "enterprise", label: "Enterprise Sales", color: "#059669", bg: "#ECFDF5", line: "#6EE7B7" },
  { id: "retail", label: "Retail & POS", color: "#0891B2", bg: "#ECFEFF", line: "#67E8F9" },
  { id: "marketing", label: "Marketing & DataBank", color: "#4F46E5", bg: "#EEF2FF", line: "#A5B4FC" },
  { id: "rbac", label: "RBAC & Approvals", color: "#0D9488", bg: "#F0FDFA", line: "#5EEAD4" },
  { id: "portals", label: "Public Portals", color: "#0284C7", bg: "#F0F9FF", line: "#7DD3FC" },
];

export const WEB_PORTALS = [
  {
    name: "Self-Order Kiosk",
    route: "/self-order",
    badge: "Retail & POS",
    color: "#059669",
    bg: "#ECFDF5",
    border: "#A7F3D0",
    description:
      "Customer-facing self-checkout terminal linked to live price lists, promotions, and product catalogs.",
  },
  {
    name: "Product Verification",
    route: "/verify-product",
    badge: "Authenticity & QA",
    color: "#0891B2",
    bg: "#ECFEFF",
    border: "#A5F3FC",
    description:
      "Public serial and QR authenticity verification portal with instant warranty status checks.",
  },
  {
    name: "Request Demo & Capture",
    route: "/request-demo",
    badge: "Marketing Funnel",
    color: "#4F46E5",
    bg: "#EEF2FF",
    border: "#C7D2FE",
    description:
      "Public inbound lead capture page synced directly with Lead Scoring, Marketing, and Sales pipelines.",
  },
  {
    name: "Customer Booking Links",
    route: "/book/consultation",
    badge: "Appointments",
    color: "#0D9488",
    bg: "#F0FDFA",
    border: "#99F6E4",
    description:
      "Shareable calendar scheduling pages backed by booking rules, availability slots, and video meetings.",
  },
  {
    name: "Lead Collaboration",
    route: "/all-menus",
    badge: "Client Portal",
    color: "#0284C7",
    bg: "#F0F9FF",
    border: "#BAE6FD",
    description:
      "Tokenized deal collaboration workspace for shared proposals, attachments, and prospect sign-offs.",
  },
];

export const COMPANION_APPS = [
  { name: "Enterprise Sales Pipeline", audience: "B2B Teams", color: "#059669", bg: "#ECFDF5", desc: "Leads, BANT qualification, deal boards & B2B quotations." },
  { name: "POS & Counter Billing", audience: "Retail Stores", color: "#0891B2", bg: "#ECFEFF", desc: "Fast barcode checkout, walk-in invoicing & store receipts." },
  { name: "Customer 360 & Offers", audience: "Loyalty & CRM", color: "#0D9488", bg: "#F0FDFA", desc: "Unified shopper history, loyalty discounts & price lists." },
  { name: "Campaigns & Sequences", audience: "Marketing Ops", color: "#4F46E5", bg: "#EEF2FF", desc: "Multi-step email drips, attribution & public lead forms." },
  { name: "WhatsApp & Meetings", audience: "Omnichannel", color: "#0284C7", bg: "#F0F9FF", desc: "Instant WhatsApp engagement & built-in video consultations." },
  { name: "DataBank & AI Co-Pilot", audience: "Growth & Admin", color: "#047857", bg: "#ECFDF5", desc: "Lead enrichment, workflow automation & BizCore AI insights." },
];

export const LANDING_FAQS = [
  {
    question: "What makes BizCore different from disconnected sales or retail tools?",
    answer:
      "BizCore brings Enterprise Sales (Leads, Deals, Quotations, Orders), Retail Sales (POS Terminal, Customer 360, Price Lists, Offers), and Marketing (Campaigns, Email Sequences, DataBank, WhatsApp) together inside one centralized data model.",
  },
  {
    question: "Can we control which teams see which workspaces and menus?",
    answer:
      "Yes. Through Organization Setup, Role Master, and Menu Access Control, administrators configure exactly which suites, pages, and actions each user role can access.",
  },
  {
    question: "Does BizCore support customer-facing kiosks and public lead portals?",
    answer:
      "Yes. Retail Self-Order (/self-order), Product Verification (/verify-product), Public Demo Capture (/request-demo), Booking Links (/book/:slug), and Customer Collaboration Portals run natively alongside internal teams.",
  },
  {
    question: "How are approvals, workflows, and custom fields configured?",
    answer:
      "Admins can build node-based automations in Workflow Studio, configure multi-level Approval Hierarchies, set up Business Rule Engines, and add custom fields via Dynamic Form Extensions.",
  },
  {
    question: "Does BizCore support multiple languages, timezones, and currencies?",
    answer:
      "Yes. BizCore supports 20 UI languages out of the box alongside organization-level currency, timezone, and regional tax/GST configuration.",
  },
];
