// Pure UTM helpers (shared by the popup and the tests).
export const FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id"];
export const REQUIRED = ["utm_source", "utm_medium", "utm_campaign"];

/** Lower-case, trim, turn spaces into the chosen separator and drop unsafe characters. */
export function slug(value, sep = "-") {
  return String(value ?? "")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .trim().toLowerCase()
    .replace(/[\s_]+/g, sep)
    .replace(/[^a-z0-9.\-_+]/g, "")
    .replace(new RegExp(`\\${sep}{2,}`, "g"), sep);
}

export function validate(params) {
  const errors = [];
  for (const f of REQUIRED) if (!params[f]) errors.push(`${f} is required`);
  for (const [k, v] of Object.entries(params)) {
    if (v && v !== slug(v, v.includes("_") ? "_" : "-")) errors.push(`${k} should be lower-case without spaces`);
  }
  return errors;
}

/** Add UTM parameters, replacing any existing utm_* while keeping other query params and the hash. */
export function buildUrl(pageUrl, params, { normalize = true, sep = "-" } = {}) {
  const url = new URL(pageUrl);
  for (const key of [...url.searchParams.keys()]) if (key.startsWith("utm_")) url.searchParams.delete(key);
  for (const f of FIELDS) {
    const raw = params[f];
    if (!raw) continue;
    url.searchParams.set(f, normalize ? slug(raw, sep) : raw);
  }
  return url.toString();
}

export function stripUtm(pageUrl) {
  const url = new URL(pageUrl);
  for (const key of [...url.searchParams.keys()]) if (key.startsWith("utm_")) url.searchParams.delete(key);
  return url.toString();
}

export function parseUtm(pageUrl) {
  const url = new URL(pageUrl);
  return Object.fromEntries(FIELDS.filter((f) => url.searchParams.has(f)).map((f) => [f, url.searchParams.get(f)]));
}
