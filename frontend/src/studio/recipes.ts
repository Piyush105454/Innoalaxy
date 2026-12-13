import {
  BadgeIndianRupee,
  Boxes,
  CalendarClock,
  Headphones,
  MessagesSquare,
  PackageCheck,
  ReceiptText,
  Repeat2,
  TrendingDown,
  type LucideIcon,
} from "lucide-react";

export const apps = {
  WhatsApp: "/tools/WhatsApp.svg",
  Gmail: "/tools/Gmail.svg",
  "Google Sheets": "/tools/Sheets.svg",
  Slack: "/tools/Slack.svg",
  Notion: "/tools/Notion.svg",
  HubSpot: "/tools/HubSpot.svg",
  "Google Drive": "/studio/google-drive.svg",
  Airtable: "/studio/airtable.svg",
  "Google Calendar": "/studio/google-calendar.svg",
  "Zoho CRM": "/studio/zoho.svg",
  WooCommerce: "/studio/woocommerce-icon.svg",
  "Microsoft Teams": "/studio/microsoft-teams.svg",
  Trello: "/studio/trello.svg",
  Twilio: "/studio/twilio-icon.svg",
  Telegram: "/studio/telegram.svg",
};
export type AppName = keyof typeof apps;
export type Recipe = {
  id: string;
  name: string;
  category: string;
  icon: LucideIcon;
  color: string;
  description: string;
  sources: AppName[];
  destinations: AppName[];
  terms: string[];
  question: string;
  metric: string;
  measure: string;
  sample: number;
  threshold: number;
  direction: "above" | "below";
  review: string;
  routine: string;
  prompt: string;
  minutes: number;
};

export const recipes: Recipe[] = [
  {
    id: "leads",
    name: "Lead follow-up",
    category: "Sales",
    icon: MessagesSquare,
    color: "green",
    description:
      "Flag unanswered enquiries and prepare a reply for the sales team.",
    sources: ["WhatsApp", "Gmail", "HubSpot"],
    destinations: ["Google Sheets", "Zoho CRM", "HubSpot"],
    terms: [
      "lead",
      "enquiry",
      "inquiry",
      "inquiries",
      "enquiries",
      "quote",
      "quotation",
      "callback",
      "sales",
      "whatsapp",
      "follow up",
      "followup",
    ],
    question:
      "Walk me through the last quote that went unanswered. Who noticed and when?",
    metric: "Median time to first reply",
    measure: "Minutes without a reply",
    sample: 75,
    threshold: 30,
    direction: "above",
    review: "Assign the lead to a salesperson and prepare a reply.",
    routine: "Keep the enquiry in the normal queue.",
    prompt:
      "Extract product, quantity, city and deadline. Draft one brief reply asking for missing details. Never invent prices, delivery dates or stock.",
    minutes: 5,
  },
  {
    id: "invoices",
    name: "Invoice checker",
    category: "Finance",
    icon: ReceiptText,
    color: "purple",
    description:
      "Catch mismatched invoice totals before they reach your ledger.",
    sources: ["Google Drive", "Gmail", "Google Sheets"],
    destinations: ["Google Sheets", "Slack", "Microsoft Teams"],
    terms: [
      "invoice",
      "bill",
      "ledger",
      "gst",
      "duplicate",
      "mismatch",
      "reconciliation",
      "tax",
    ],
    question:
      "Show me the last invoice correction. How long did it take to find the error?",
    metric: "Corrections per 100 invoices",
    measure: "Absolute difference from expected total (₹)",
    sample: 1000,
    threshold: 0,
    direction: "above",
    review: "Hold the invoice for accounts review.",
    routine: "Send to the standard approval queue.",
    prompt:
      "Return the invoice ID, subtotal, tax, adjustments, total and exact source lines. Flag missing amounts. Never post to a ledger.",
    minutes: 6,
  },
  {
    id: "support",
    name: "Support triage",
    category: "Support",
    icon: Headphones,
    color: "blue",
    description:
      "Find overdue tickets and draft an escalation for a team lead.",
    sources: ["Gmail", "WhatsApp", "Telegram"],
    destinations: ["Slack", "Trello", "Microsoft Teams"],
    terms: [
      "ticket",
      "support",
      "complaint",
      "help desk",
      "resolution",
      "agent",
      "slow response",
      "customer service",
      "escalation",
      "issue",
    ],
    question: "What was the last support issue a customer had to raise twice?",
    metric: "Overdue tickets per week",
    measure: "Hours since ticket opened",
    sample: 8,
    threshold: 4,
    direction: "above",
    review: "Escalate to the duty manager with a draft summary.",
    routine: "Keep the case in its current queue.",
    prompt:
      "Summarise the issue, requests already made and next step. Cite the latest message. Do not promise refunds or account changes.",
    minutes: 4,
  },
  {
    id: "stock",
    name: "Stock alerts",
    category: "Operations",
    icon: Boxes,
    color: "amber",
    description: "Spot low inventory and prepare a reorder request for review.",
    sources: ["WooCommerce", "Airtable", "Google Sheets"],
    destinations: ["Slack", "Gmail", "Trello"],
    terms: [
      "inventory",
      "stock",
      "restock",
      "warehouse",
      "sku",
      "reorder",
      "suppliers",
      "procurement",
    ],
    question:
      "When did a stockout last cost you a sale? How do you check replenishment today?",
    metric: "Stockouts per month",
    measure: "Units available",
    sample: 8,
    threshold: 12,
    direction: "below",
    review: "Draft a restock request for the buyer.",
    routine: "Leave stock under routine monitoring.",
    prompt:
      "List SKU, warehouse, remaining quantity and vendor lead time from the record. Draft a request for a buyer to check open orders. Never place an order.",
    minutes: 3,
  },
  {
    id: "payments",
    name: "Payment reminders",
    category: "Finance",
    icon: BadgeIndianRupee,
    color: "rose",
    description: "Prioritise unpaid balances and draft a polite reminder.",
    sources: ["Google Sheets", "Airtable", "Zoho CRM"],
    destinations: ["Gmail", "WhatsApp", "Microsoft Teams"],
    terms: [
      "payment",
      "overdue",
      "paid",
      "unpaid",
      "balance",
      "collection",
      "debt",
      "late fee",
      "receivables",
    ],
    question:
      "Which overdue payments needed manual chasing last month? Were any already settled?",
    metric: "Days to collect payment",
    measure: "Days past due",
    sample: 9,
    threshold: 3,
    direction: "above",
    review: "Check payment status and disputes before drafting a reminder.",
    routine: "Wait until the grace period ends.",
    prompt:
      "Draft a neutral reminder with invoice reference and due date. If paid, disputed or uncertain, return a review flag only. Never mention penalties.",
    minutes: 5,
  },
  {
    id: "delivery",
    name: "Delivery exceptions",
    category: "Operations",
    icon: PackageCheck,
    color: "teal",
    description: "Find late shipments before the customer needs to ask.",
    sources: ["WooCommerce", "Google Sheets", "Airtable"],
    destinations: ["Slack", "WhatsApp", "Telegram"],
    terms: [
      "delivery",
      "shipping",
      "shipment",
      "tracking",
      "dispatch",
      "courier",
      "order status",
      "logistics",
      "late order",
    ],
    question:
      "How did you discover the last delayed order? When did the customer hear about it?",
    metric: "Late orders without an update",
    measure: "Hours past promised delivery",
    sample: 10,
    threshold: 2,
    direction: "above",
    review: "Ask dispatch to verify the delay before sharing an update.",
    routine: "Keep tracking the order.",
    prompt:
      "Extract order reference, last verified status and date. Prepare a holding reply without an estimated arrival unless the carrier confirms it.",
    minutes: 4,
  },
  {
    id: "bookings",
    name: "Booking confirmation",
    category: "Operations",
    icon: CalendarClock,
    color: "blue",
    description: "Find unconfirmed appointments close to their start time.",
    sources: ["Google Calendar", "Google Sheets", "Airtable"],
    destinations: ["Twilio", "Gmail", "WhatsApp"],
    terms: [
      "booking",
      "calendar",
      "appointment",
      "meeting",
      "schedule",
      "no show",
      "reschedule",
      "slot",
    ],
    question:
      "How often did an unconfirmed booking leave a slot empty last week?",
    metric: "No-shows per 100 bookings",
    measure: "Hours until unconfirmed appointment",
    sample: 6,
    threshold: 24,
    direction: "below",
    review: "Check contact consent and prepare a confirmation request.",
    routine: "Wait for the confirmation window.",
    prompt:
      "Draft an appointment reminder with local time, timezone and reschedule instructions. Exclude private details. Do not change the calendar.",
    minutes: 3,
  },
  {
    id: "renewals",
    name: "Renewal watch",
    category: "Sales",
    icon: Repeat2,
    color: "purple",
    description: "Give account owners a heads-up before a renewal deadline.",
    sources: ["HubSpot", "Zoho CRM", "Airtable"],
    destinations: ["Trello", "Slack", "Gmail"],
    terms: [
      "renewal",
      "retention",
      "churn",
      "subscription",
      "contract",
      "cancel",
      "expiry",
      "expire",
    ],
    question:
      "Why did the last renewal slip? When did your team start the conversation?",
    metric: "Renewals reviewed before deadline",
    measure: "Days to renewal",
    sample: 11,
    threshold: 30,
    direction: "below",
    review: "Prepare a renewal brief for the account owner.",
    routine: "Review at the next account meeting.",
    prompt:
      "List verified contract dates, open concerns and one question for the customer. Avoid offers, pricing changes or auto-renewals.",
    minutes: 10,
  },
  {
    id: "reporting",
    name: "Sales reporting",
    category: "Sales",
    icon: TrendingDown,
    color: "green",
    description: "Highlight branches with a sales drop for the weekly review.",
    sources: ["Google Sheets", "HubSpot", "Airtable"],
    destinations: ["Notion", "Gmail", "Microsoft Teams"],
    terms: [
      "report",
      "breakdown",
      "weekly",
      "daily",
      "dashboard",
      "spreadsheet",
      "excel",
      "branch",
      "analytics",
      "summary",
    ],
    question: "Can you show me the last report and the decision it changed?",
    metric: "Minutes spent per report",
    measure: "Drop versus previous week (%)",
    sample: 16,
    threshold: 10,
    direction: "above",
    review: "Flag the branch for a data check and manager review.",
    routine: "Include the branch in the standard summary.",
    prompt:
      "Summarise supplied differences by branch. Flag missing rows or a zero baseline. Never infer causes or extrapolate from missing branches.",
    minutes: 25,
  },
];

export function rankFeedback(notes: string) {
  const normalise = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const rows = Array.from(
    new Set(
      notes
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  );
  const normalized = rows.map(normalise);
  const ranks = recipes
    .map((recipe) => {
      const evidence = rows.filter((_, i) =>
        recipe.terms.some((term) =>
          new RegExp("(^| )" + term + "(?:s|es)?( |$)").test(normalized[i]),
        ),
      );
      return { recipe, evidence };
    })
    .filter((m) => m.evidence.length > 0)
    .sort((a, b) => b.evidence.length - a.evidence.length);
  const matched = new Set(ranks.flatMap((m) => m.evidence));
  return {
    ranks,
    total: rows.length,
    unmatched: rows.filter((row) => !matched.has(row)),
  };
}
