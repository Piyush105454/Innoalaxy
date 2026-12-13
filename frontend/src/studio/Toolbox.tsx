import { Toolkit, type Resource } from "../components/WorkflowLab";

const extra: Resource[] = [
  [
    "Tesseract",
    "Tool",
    "Read text from scanned invoices before reviewing totals.",
    "Local OCR · needs language data",
    "https://github.com/tesseract-ocr/tesseract",
  ],
  [
    "Google Calendar",
    "API",
    "Check availability before booking a call.",
    "Google account · usage quotas",
    "https://developers.google.com/workspace/calendar/api/guides/quota",
  ],
  [
    "HubSpot for WordPress",
    "Plugin",
    "Capture inbound enquiries and pass them to a CRM.",
    "Free plugin · HubSpot account needed",
    "https://wordpress.org/plugins/leadin/",
  ],
  [
    "ERPNext",
    "Tool",
    "Track inventory, invoices and order fulfilment.",
    "Open source · self-host or pay for hosting",
    "https://github.com/frappe/erpnext",
  ],
  [
    "Google Drive",
    "API",
    "Move approved invoices to a shared folder.",
    "Account and storage limits apply",
    "https://developers.google.com/workspace/drive/api/guides/limits",
  ],
  [
    "Flamingo",
    "Plugin",
    "Store Contact Form 7 submissions for later follow-up.",
    "Free · review retention and access in WordPress",
    "https://wordpress.org/plugins/flamingo/",
  ],
  [
    "Activepieces",
    "Tool",
    "Route records through approvals and app connections.",
    "Self-host the community edition · paid features available",
    "https://github.com/activepieces/activepieces",
  ],
  [
    "Telegram Bot",
    "API",
    "Send stock alerts to an opted-in team chat.",
    "Rate limits · optional paid broadcasts",
    "https://core.telegram.org/bots/api",
  ],
  [
    "WP Mail SMTP",
    "Plugin",
    "Route WordPress notifications through a mail provider.",
    "Free version · email provider charges may apply",
    "https://wordpress.org/plugins/wp-mail-smtp/",
  ],
  [
    "Metabase",
    "Tool",
    "Build a dashboard for quote turnaround or sales trends.",
    "Open-source edition · hosting required",
    "https://github.com/metabase/metabase",
  ],
  [
    "Google Forms",
    "API",
    "Read customer survey responses for research.",
    "Google account · usage quotas",
    "https://developers.google.com/workspace/forms/api/limits",
  ],
  [
    "Forminator",
    "Plugin",
    "Build a quote calculator or an intake form in WordPress.",
    "Free version · advanced features may cost extra",
    "https://wordpress.org/plugins/forminator/",
  ],
  [
    "OpenRefine",
    "Tool",
    "Clean a messy CSV and group inconsistent customer names.",
    "Runs locally · review changes before export",
    "https://openrefine.org/",
  ],
  [
    "WordPress REST",
    "API",
    "Read product guides and prepare draft posts.",
    "Built into WordPress · hosting and permissions required",
    "https://developer.wordpress.org/rest-api/",
  ],
  [
    "Redirection",
    "Plugin",
    "Find broken links and redirect retired campaign pages.",
    "Free WordPress plugin · check log retention",
    "https://wordpress.org/plugins/redirection/",
  ],
  [
    "Node-RED",
    "Tool",
    "Route device and warehouse events through a visual flow.",
    "Local or self-hosted · infrastructure costs apply",
    "https://nodered.org/",
  ],
  [
    "GitHub REST",
    "API",
    "Turn approved product feedback into engineering issues.",
    "Account permissions and request limits apply",
    "https://docs.github.com/en/rest",
  ],
  [
    "WooCommerce REST",
    "API",
    "Check paid orders against fulfilment records.",
    "Requires an existing WooCommerce store",
    "https://developer.woocommerce.com/docs/apis/rest-api/",
  ],
];

export function Toolbox() {
  return <Toolkit extra={extra} />;
}
