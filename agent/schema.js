/**
 * Schema definitions & validation constraints for Composio App Research
 */

export const ALLOWED_CATEGORIES = [
  "CRM and Sales",
  "Support and Helpdesk",
  "Communications and Messaging",
  "Marketing, Ads, Email and Social",
  "Ecommerce",
  "Data, SEO and Scraping",
  "Developer, Infra and Data platforms",
  "Productivity and Project Management",
  "Finance and Fintech",
  "AI, Research and Media-native"
];

export const ALLOWED_VERDICTS = [
  "Immediate Win",
  "Requires Paid Account",
  "Partnership / Gated",
  "Requires Approval",
  "Blocked / No API",
  "Requires Cloud Access",
  "Requires Workaround"
];

export const ALLOWED_ACCESS_MODELS = [
  "Self-Serve Free Plan",
  "Self-Serve Free Trial",
  "Self-Serve Sandbox",
  "Self-Serve Free (Open Source)",
  "Paid Plan Required",
  "Gated / Enterprise Contact",
  "Requires Developer Approval",
  "Undocumented / Community MCP",
  "Requires Seller Account & Developer Vetting"
];

/**
 * Validate a single App Research Object
 * @param {Object} app 
 * @returns {Object} { valid: boolean, errors: string[] }
 */
export function validateAppEntry(app) {
  const errors = [];

  if (!app.id || typeof app.id !== 'number') {
    errors.push(`Missing or invalid 'id' property.`);
  }

  if (!app.name || typeof app.name !== 'string') {
    errors.push(`Missing or invalid 'name' property.`);
  }

  if (!app.category || !ALLOWED_CATEGORIES.includes(app.category)) {
    errors.push(`Invalid category: '${app.category}'.`);
  }

  if (!app.description || typeof app.description !== 'string') {
    errors.push(`Missing description.`);
  }

  if (!Array.isArray(app.auth_methods) || app.auth_methods.length === 0) {
    errors.push(`auth_methods must be a non-empty array.`);
  }

  if (!app.verdict) {
    errors.push(`Missing buildability verdict.`);
  }

  if (!app.evidence_url || !app.evidence_url.startsWith('http')) {
    errors.push(`Invalid evidence URL: '${app.evidence_url}'.`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
