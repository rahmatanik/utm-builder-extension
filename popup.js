import { FIELDS, buildUrl, stripUtm, parseUtm, validate } from "./utm.js";

const $ = (s) => document.querySelector(s);
const form = $("#form");
let pageUrl = "";

const values = () => Object.fromEntries(FIELDS.filter((f) => form.elements[f]).map((f) => [f, form.elements[f].value.trim()]));

function render() {
  if (!pageUrl) return;
  const params = values();
  const normalize = $("#normalize").checked;
  $("#result").textContent = buildUrl(pageUrl, params, { normalize });
  const filled = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
  // In normalize mode values are cleaned automatically, so only missing fields matter.
  const errors = validate(filled).filter((e) => !normalize || e.endsWith("is required"));
  $("#errors").replaceChildren(...errors.map((e) => Object.assign(document.createElement("li"), { textContent: e })));
  $("#copy").disabled = errors.some((e) => e.endsWith("is required"));
  chrome.storage.local.set({ draft: params });
}

async function copy(text, button) {
  await navigator.clipboard.writeText(text);
  const label = button.textContent;
  button.textContent = "Copied ✓";
  setTimeout(() => (button.textContent = label), 1200);
}

async function loadPresets() {
  const { presets = {} } = await chrome.storage.sync.get("presets");
  const select = $("#preset");
  select.length = 1;
  for (const name of Object.keys(presets).sort()) select.add(new Option(name, name));
  return presets;
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  pageUrl = tab?.url && /^https?:/.test(tab.url) ? tab.url : "";
  if (!pageUrl) {
    $("#result").textContent = "Open a web page (http/https) to build a link.";
    return;
  }
  const existing = parseUtm(pageUrl);
  const { draft = {} } = await chrome.storage.local.get("draft");
  for (const [k, v] of Object.entries({ ...draft, ...existing })) if (form.elements[k]) form.elements[k].value = v;
  let presets = await loadPresets();

  form.addEventListener("input", render);
  $("#normalize").addEventListener("change", render);
  $("#preset").addEventListener("change", (e) => {
    const p = presets[e.target.value];
    if (p) for (const [k, v] of Object.entries(p)) if (form.elements[k]) form.elements[k].value = v;
    render();
  });
  $("#save").addEventListener("click", async () => {
    const name = prompt("Preset name", values().utm_campaign || "preset");
    if (!name) return;
    presets = { ...presets, [name]: values() };
    await chrome.storage.sync.set({ presets });
    await loadPresets();
  });
  $("#copy").addEventListener("click", (e) => copy($("#result").textContent, e.currentTarget));
  $("#clean").addEventListener("click", (e) => copy(stripUtm(pageUrl), e.currentTarget));
  render();
}

init();
