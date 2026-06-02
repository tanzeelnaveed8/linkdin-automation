export interface TemplateVariables {
  first_name?: string;
  last_name?: string;
  company?: string;
  job_title?: string;
}

const PLACEHOLDER_MAP: TemplateVariables = {
  first_name: "[First Name]",
  last_name: "[Last Name]",
  company: "[Company]",
  job_title: "[Job Title]",
};

export function renderTemplate(
  template: string,
  variables: TemplateVariables,
  usePreview = false
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    const value = variables[key as keyof TemplateVariables];
    if (value) return value;
    if (usePreview) return PLACEHOLDER_MAP[key as keyof TemplateVariables] ?? match;
    return match;
  });
}

export function extractVariables(template: string): string[] {
  const matches = template.match(/\{\{(\w+)\}\}/g) ?? [];
  return [...new Set(matches.map((m) => m.slice(2, -2)))];
}

export function validateVariables(variables: string[]): string[] {
  const valid = Object.keys(PLACEHOLDER_MAP);
  return variables.filter((v) => !valid.includes(v));
}
