export const platforms = [
  [
    "n8n",
    "Visual flows and custom logic",
    "https://n8n.io/integrations/",
    "n8n-icon",
  ],
  ["Zapier", "Simple app handoffs", "https://zapier.com/apps", "zapier-icon"],
  ["Make", "Multi-step scenarios", "https://www.make.com/en/integrations", ""],
  [
    "Pipedream",
    "API and code workflows",
    "https://pipedream.com/apps",
    "pipedream",
  ],
  [
    "Power Automate",
    "Microsoft 365 workflows",
    "https://learn.microsoft.com/en-us/connectors/connector-reference/",
    "",
  ],
  [
    "Activepieces",
    "Open-source flows",
    "https://www.activepieces.com/pieces",
    "",
  ],
] as const;

export type Platform = (typeof platforms)[number][0];
const instructions: Record<Platform, string> = {
  n8n: "Import the JSON into a new n8n workflow. Execute once and inspect each branch by changing the example.",
  Zapier:
    "Create a Zap with a test record. Add Paths for review and routine outcomes or use a Filter to keep only review cases. Check plan limits.",
  Make: "Create a scenario with a test input and a router. Set one filter for review and a fallback route for routine cases. Start with Run once.",
  Pipedream:
    "Create a workflow with a manual test event. Add an If/Else control step and preview both routes in the editor.",
  "Power Automate":
    "Create an instant cloud flow with a manual numeric input. Add a Condition, then an approval action on the review branch.",
  Activepieces:
    "Create a flow with a test trigger. Add a router using the review condition. Put an approval step on the matched branch.",
};
export const setupSteps = (
  platform: Platform,
  source: string,
  destination: string,
  measure: string,
) => [
  instructions[platform],
  `Map a numeric field from ${source} (${measure}). Reject missing values and duplicates before testing the rule.`,
  `Configure ${destination} in ${platform}. Test with a private account and require human approval before writing any data.`,
];
