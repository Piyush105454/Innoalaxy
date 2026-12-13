# Innoalaxy automation studio

## First customer and offer

Start by testing one problem with Indian distributors that receive frequent quote requests over WhatsApp or IndiaMART. Enquiries move into a sheet or CRM, but a salesperson may miss a handoff. The customer is buying a timely, accountable reply. The first pilot should show which enquiries waited too long, who reviewed them and whether fewer fell through.

This is a hypothesis. No customer interviews, sales figures or commitments were available in this repository. Sample notes, volume, prices and savings in the studio are illustrative.

## What existing products already solve

| Reference checked on 13 December 2026 | Observation | Implication for Innoalaxy |
| --- | --- | --- |
| [n8n](https://github.com/n8n-io/n8n#readme) and its [base-node manifest](https://github.com/n8n-io/n8n/blob/master/packages/nodes-base/package.json) | A visual builder, a template library and hundreds of nodes, including WhatsApp, Gmail and Zoho CRM | Start with a customer's own automation account. Supply the routing decision, test cases, and a handover. |
| [Activepieces](https://github.com/activepieces/activepieces#readme) | Integrations and human approval steps | Make review explicit, name an owner and define what happens when a message is missing data. |
| [ERPNext](https://github.com/frappe/erpnext#readme) | Invoices, accounting, stock and order management already live together in an ERP | Keep an existing system of record. Handle exceptions between inboxes and that system. |
| [LiteLLM price map](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json) | Providers and model rates vary. Some rows lack dependable prices. | Compare a realistic workload, then validate accuracy, latency and actual bills before recommending a provider. |

A long menu of integrations alone gives owners little reason to pay. A repeatable implementation, an agreed success measure and evidence of business impact make a stronger offer.

## Validate before scaling

1. Interview ten owners and the salespeople who manage incoming enquiries. Ask for the last missed quote, who noticed, and a redacted example. Record their current workaround, frequency, cost and purchasing authority. Ask what they already tried.
2. Put one anonymous note per line into **Customer research**. Inspect the quotes for the top themes and read the unmatched notes. A complaint repeated by one person does not represent several customers. Test the proposed problem with a second prospect.
3. Choose **Lead follow-up**. Agree on working hours, when a lead becomes overdue and who can approve a reply. Use historical response times as test inputs. Include equal-to-threshold, duplicate, incomplete and after-hours cases. Handle invalid, duplicate and out-of-hours records before the numeric rule in a live flow.
4. Offer a paid installation for one source, one review rule, one destination, a handover and a two-week measurement period. Use a week of baseline data. Define the primary metric as the share of eligible enquiries answered within the agreed time. Also track the median reply time, staff minutes per enquiry, duplicate replies and missed handoffs.
5. Seek three paid pilots as a learning goal. Review what customers actually paid, how many returned, delivery hours and support costs. Reuse a template only when teams share the same decision and integration requirements.

### Measure a lead pilot

In **Plan a pilot**, select **Lead follow-up**. Under **Did more leads get a timely reply?**, set the target in minutes. Paste one first-reply time per eligible enquiry for each period. Use `missed` for an unanswered lead past the target. Exclude still-open enquiries inside the target. Count each lead once and apply the same opening-hours rule to both periods. These anonymous durations stay in the browser. The comparison download contains only summary statistics.

With a 30-minute target, the illustrative entries `10, 22, 64, missed, 48` give 2 of 5 timely replies. The pilot sample `8, 14, 23, 12, 40` gives 4 of 5, a 40 percentage point increase. Medians use answered enquiries only. Check the unanswered count alongside the median. These small samples demonstrate the calculator. They cannot establish that automation caused an improvement.

## Revenue experiment

| Offer | Proposed price to test | Scope |
| --- | --- | --- |
| Discovery | Free | Local feedback matching, rule tests, cost estimates and starter exports |
| Setup | ₹15,000 once | One workflow, account setup in the customer's system, tests, exception handling and handover |
| Care plan | ₹1,500 per month, optional | Agreed monitoring and a limited change allowance. Quote vendor charges separately. |

Review the platform licence for each customer engagement. See [n8n's licensing guidance](https://docs.n8n.io/sustainable-use-license/) before offering hosted access.

**Customer economics.** If 200 monthly tasks each save five minutes after review, that frees 16.7 hours. At ₹450 per hour the capacity is worth ₹7,500. If all running costs total ₹1,500, potential net value is ₹6,000 per month. The setup pays back in 2.5 months if the team can realise that value. Include vendor bills in the running cost. With only 40 such tasks, the same monthly cost consumes the full benefit.

**Our economics.** As an example, twelve hours of setup labour at ₹600 per hour and ₹800 of direct expenses leave ₹7,000 of contribution from a ₹15,000 pilot before sales, overhead and taxes. Two hours of support at the same rate leave only ₹300 from a ₹1,500 care plan before infrastructure. Cap the scope or change the price if support exceeds budget.

**Next feature to validate.** Ask a pilot customer for permission to import response timestamps from one source and measure baseline versus outcome. Build a live connector only after confirming which system holds the timestamps and who approves writes.

## Operating notes

- Open `/studio` from **Agent library**. Guest workflow settings use browser storage. Signed-in accounts use a different local key. The research notes stay in memory until the user downloads them or explicitly requests server analysis. Redact notes before processing. AI interpretation requires Clerk and the existing Groq or Gemini configuration. The provider may retain submitted data under its own terms.
- An n8n download contains a manual trigger, a numeric sample, a strict comparison, two output branches and setup notes. It is inactive and has no credentials. Import into a test instance and confirm both outcomes. The other five exports are platform-specific text guides. Authentication, mapping and approval steps for external accounts are manual. No customer contact, vendor API write or purchase is automated.
- The quote action opens a draft in the customer's email app. It includes their scope and financial assumptions for review. It collects no payment and sends nothing by itself.
- `GET /catalog/nodes` and `GET /catalog/models` refresh on the first request of each UTC day. An independent database lease for each feed allows other workers to serve the last good data. Failed refreshes retry on a subsequent request after 30 minutes. The UI checks on page load, every hour while mounted, or on manual refresh. An offline subset is bundled for outages. The 27 toolbox entries, agent templates and written guides are curated manually. Check vendor terms before relying on a free plan.
- The backend creates the `catalog_snapshots` table at startup. For restricted database roles, apply just the new table definition from `database/neon_schema.sql` before deploying. Allow HTTPS to `raw.githubusercontent.com` in the backend. The scheduled GitHub workflow requests each public endpoint at 01:17 UTC after merge to the default branch. Set the repository Actions secret `VITE_API_BASE_URL` to the deployed HTTPS API base for that scheduled check. The daily on-request refresh works independently.
- The frontend uses `VITE_API_BASE_URL` and `VITE_CLERK_PUBLISHABLE_KEY`. Verify that the Clerk development domain is reachable. No AI, database or automation secrets belong in the browser.
- From the frontend run `node --test tests/studio.test.mjs` and `npm run build`. Run backend tests with an isolated database using `DATABASE_URL=sqlite+pysqlite:///:memory: .venv/bin/pytest backend/tests` from the repository root. Test fixtures drop and recreate tables.
- The directory lists upstream node definitions, including trigger and utility nodes. They are not all distinct services. The model list is a filtered snapshot of chat-model entries for selected providers. Aliases and previews may appear. Only compare entries with verified positive input and output rates. Check provider data terms and pricing before use.

Integration marks come from [SVG Logos](https://github.com/gilbarbara/logos) via Iconify. Trademarks belong to their respective owners. The model snapshot uses [LiteLLM](https://github.com/BerriAI/litellm) metadata, with its licence in `frontend/public/studio/LiteLLM-LICENSE.txt`.
