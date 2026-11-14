// Project Planner front end.
// Talks to the backend via POST /api/plan. See API.md for the contract.
//
// Add ?mock to the URL (e.g. index.html?mock) to use fake data
// so the UI works before the backend exists.

const API_URL = "/api/plan";
const USE_MOCK = new URLSearchParams(window.location.search).has("mock");

const STACK_LABELS = {
  languages: "Languages",
  frameworks: "Frameworks",
  libraries: "Libraries",
  environment: "Environment & tooling",
};

const form = document.getElementById("plan-form");
const ideaInput = document.getElementById("idea");
const submitBtn = document.getElementById("submit-btn");
const charCount = document.getElementById("char-count");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const summaryEl = document.getElementById("summary");
const stepsEl = document.getElementById("steps");
const stackEl = document.getElementById("stack");
const copyBtn = document.getElementById("copy-btn");
const copyLabel = copyBtn.querySelector(".copy-label");
const modeLabel = document.getElementById("mode-label");
const skeletonEl = document.getElementById("skeleton");
const stepCountEl = document.getElementById("step-count");

const SVG = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const STACK_ICONS = {
  languages: SVG('<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>'),
  frameworks: SVG('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  libraries: SVG('<path d="M4 19V5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2Z"/><path d="M4 19a2 2 0 0 1 2-2h12"/>'),
  environment: SVG('<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>'),
};
const DEFAULT_STACK_ICON = SVG('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/>');

let currentPlan = null;

modeLabel.textContent = USE_MOCK ? "Demo mode · mock data" : "Connected";
modeLabel.title = USE_MOCK
  ? "Using mock data. Remove ?mock from the URL to call the real backend."
  : `Connected to ${API_URL}`;
modeLabel.classList.toggle("demo", USE_MOCK);

// ---------- API ----------

async function fetchPlan(idea) {
  if (USE_MOCK) return mockPlan(idea);

  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idea }),
  });

  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error(`Server returned ${res.status} with a non-JSON response.`);
  }

  if (!res.ok) {
    throw new Error(data.error || `Server returned ${res.status}.`);
  }
  return data;
}

function mockPlan(idea) {
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve({
          summary: `A plan for: "${idea}"`,
          steps: [
            { title: "Define the scope", description: "Write down the core features for v1 and what is explicitly out of scope." },
            { title: "Set up the project", description: "Create the repo, initialise the module, add a .gitignore and a README." },
            { title: "Design the data model", description: "Decide what you need to store and sketch the tables or structs." },
            { title: "Build the core logic", description: "Implement the main feature end to end with no UI polish." },
            { title: "Add a simple interface", description: "Expose the logic through a CLI or HTTP endpoints." },
            { title: "Test and deploy", description: "Write a few tests, containerise with Docker and deploy somewhere free." },
          ],
          stack: {
            languages: ["Go"],
            frameworks: ["net/http"],
            libraries: ["database/sql", "pgx"],
            environment: ["PostgreSQL", "Docker", "GitHub Actions"],
          },
        }),
      800
    )
  );
}

// ---------- Rendering ----------

function renderPlan(plan) {
  currentPlan = plan;

  summaryEl.textContent = plan.summary || "";
  summaryEl.hidden = !plan.summary;

  stepsEl.replaceChildren(
    ...(plan.steps || []).map((step) => {
      const li = document.createElement("li");
      const title = document.createElement("p");
      title.className = "step-title";
      title.textContent = step.title;
      const desc = document.createElement("p");
      desc.className = "step-desc";
      desc.textContent = step.description;
      li.append(title, desc);
      return li;
    })
  );

  const stepTotal = (plan.steps || []).length;
  stepCountEl.textContent = `${stepTotal} ${stepTotal === 1 ? "step" : "steps"}`;
  stepCountEl.hidden = stepTotal === 0;

  const stack = plan.stack || {};
  const groups = Object.entries(stack).filter(([, items]) => Array.isArray(items) && items.length);
  stackEl.replaceChildren(
    ...groups.map(([key, items]) => {
      const group = document.createElement("div");
      group.className = "stack-group";
      const heading = document.createElement("h4");
      const icon = document.createElement("span");
      icon.className = "stack-icon";
      icon.innerHTML = STACK_ICONS[key] || DEFAULT_STACK_ICON;
      heading.append(icon, document.createTextNode(STACK_LABELS[key] || key));
      const chips = document.createElement("div");
      chips.className = "chips";
      items.forEach((item) => {
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = item;
        chips.append(chip);
      });
      group.append(heading, chips);
      return group;
    })
  );

  resultsEl.hidden = false;
}

function showStatus(message, { loading = false, error = false } = {}) {
  statusEl.replaceChildren();
  if (loading) {
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    statusEl.append(spinner);
  }
  statusEl.append(document.createTextNode(message));
  statusEl.classList.toggle("error", error);
  statusEl.hidden = false;
}

function hideStatus() {
  statusEl.hidden = true;
}

function planToMarkdown(plan) {
  const lines = ["# Project plan", ""];
  if (plan.summary) lines.push(plan.summary, "");
  lines.push("## Steps", "");
  (plan.steps || []).forEach((s, i) => lines.push(`${i + 1}. **${s.title}**: ${s.description}`));
  lines.push("", "## Suggested stack", "");
  Object.entries(plan.stack || {}).forEach(([key, items]) => {
    if (Array.isArray(items) && items.length) {
      lines.push(`- **${STACK_LABELS[key] || key}:** ${items.join(", ")}`);
    }
  });
  return lines.join("\n");
}

// ---------- Events ----------

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const idea = ideaInput.value.trim();
  if (!idea) return;

  submitBtn.disabled = true;
  resultsEl.hidden = true;
  showStatus("Generating your plan…", { loading: true });
  skeletonEl.hidden = false;

  try {
    const plan = await fetchPlan(idea);
    hideStatus();
    skeletonEl.hidden = true;
    renderPlan(plan);
  } catch (err) {
    skeletonEl.hidden = true;
    const msg =
      err instanceof TypeError
        ? "Couldn't reach the backend. Is the server running? (Add ?mock to the URL to test the UI without it.)"
        : err.message;
    showStatus(msg, { error: true });
  } finally {
    submitBtn.disabled = false;
  }
});

ideaInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    form.requestSubmit();
  }
});

function updateCharCount() {
  charCount.textContent = `${ideaInput.value.length} / ${ideaInput.maxLength}`;
}

ideaInput.addEventListener("input", updateCharCount);

document.querySelectorAll(".example").forEach((btn) => {
  btn.addEventListener("click", () => {
    ideaInput.value = btn.dataset.idea;
    updateCharCount();
    ideaInput.focus();
  });
});

copyBtn.addEventListener("click", async () => {
  if (!currentPlan) return;
  try {
    await navigator.clipboard.writeText(planToMarkdown(currentPlan));
    copyLabel.textContent = "Copied";
    copyBtn.classList.add("copied");
  } catch {
    copyLabel.textContent = "Copy failed";
  }
  setTimeout(() => {
    copyLabel.textContent = "Copy as Markdown";
    copyBtn.classList.remove("copied");
  }, 1500);
});
