/* ============================================================================
   1. SUPABASE CONFIGURATION (Optional - Replace when ready to deploy live)
   ============================================================================ */
// To connect Supabase:
// 1. Create a free project at https://supabase.com
// 2. Run this SQL in Supabase SQL Editor:
//    CREATE TABLE survey_responses (
//      id BIGSERIAL PRIMARY KEY,
//      created_at TIMESTAMPTZ DEFAULT NOW(),
//      q1_role TEXT,
//      q2_primary_factor TEXT,
//      q3_financing_option TEXT,
//      q4_interest_rate_strategy TEXT,
//      q5_repayment_metric TEXT,
//      q6_max_leverage TEXT,
//      q7_biggest_risk TEXT,
//      q8_stress_test_freq TEXT
//    );
// 3. Paste your Project URL and Anon Key below:

const SUPABASE_URL = "YOUR_SUPABASE_URL"; // e.g., "https://xyzcompany.supabase.co"
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY"; // e.g., "eyJhbGciOi..."

const STORAGE_KEY = "capital_mobilization_survey_v1";
const isSupabaseConfigured =
  SUPABASE_URL !== "YOUR_SUPABASE_URL" &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY" &&
  typeof window.supabase !== "undefined";

const supabaseClient = isSupabaseConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/* ============================================================================
   2. SURVEY DEFINITION (8 Multiple-Choice Questions)
   ============================================================================ */
const QUESTIONS = [
  {
    id: "q1_role",
    label: "1. Which best describes your current role in the finance industry?",
    options: [
      "Corporate Finance / Treasury",
      "Commercial / Investment Banking",
      "Asset / Wealth Management",
      "Accounting / Audit / Risk",
      "Fintech / Microfinance / Other",
    ],
  },
  {
    id: "q2_primary_factor",
    label: "2. What is the single most important factor influencing your borrowing (capital mobilization) decisions?",
    options: [
      "Cost of capital (interest rate & fees)",
      "Cash flow stability & repayment capacity",
      "Strategic growth / ROI potential",
      "Credit rating & covenant flexibility",
      "Market timing & macro conditions",
    ],
  },
  {
    id: "q3_financing_option",
    label: "3. Which financing option do you prefer most when mobilizing medium- to long-term capital?",
    options: [
      "Traditional bank term loans",
      "Corporate bonds / debt securities",
      "Revolving credit lines / overdrafts",
      "Equity or hybrid financing",
      "Internal retained earnings before borrowing",
    ],
  },
  {
    id: "q4_interest_rate_strategy",
    label: "4. How do you typically manage interest rate exposure when taking on new debt?",
    options: [
      "Lock in fixed rates for predictability",
      "Use floating rates to benefit from potential cuts",
      "Blend fixed & floating (50/50 or laddered)",
      "Hedge floating exposure using swaps/caps",
    ],
  },
  {
    id: "q5_repayment_metric",
    label: "5. Which primary metric do you rely on most to evaluate repayment capacity?",
    options: [
      "DSCR (Debt Service Coverage Ratio)",
      "Interest Coverage Ratio (EBIT / Interest)",
      "Debt-to-EBITDA / Leverage Ratio",
      "Free Cash Flow (FCF) projections",
    ],
  },
  {
    id: "q6_max_leverage",
    label: "6. What is your comfort threshold for total debt relative to equity (or assets) in normal market conditions?",
    options: [
      "Conservative (under 0.5x)",
      "Moderate (0.5x – 1.0x)",
      "Balanced-Aggressive (1.0x – 2.0x)",
      "High Leverage (above 2.0x)",
    ],
  },
  {
    id: "q7_biggest_risk",
    label: "7. Which financial risk concerns you most during a capital mobilization cycle?",
    options: [
      "Refinancing / rollover risk",
      "Interest rate spikes",
      "Liquidity shortfall / cash crunch",
      "Foreign exchange (FX) volatility",
      "Covenant breach risk",
    ],
  },
  {
    id: "q8_stress_test_freq",
    label: "8. How frequently do you stress-test your borrowing capacity against downturn scenarios?",
    options: [
      "Quarterly or more often",
      "Semi-annually",
      "Annually / during budgeting",
      "Only before major financing events",
    ],
  },
];

/* ============================================================================
   3. DATA LAYER (Supabase + localStorage Fallback)
   ============================================================================ */
async function loadResponses() {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("survey_responses")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) return data;
    console.warn("Supabase fetch failed; falling back to localStorage:", error);
  }

  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

async function saveResponse(entry) {
  if (supabaseClient) {
    const { error } = await supabaseClient
      .from("survey_responses")
      .insert([entry]);

    if (error) {
      console.error("Supabase insert failed:", error);
      alert("Could not save to Supabase. Saving locally instead.");
    } else {
      return;
    }
  }

  const current = await loadResponses();
  current.unshift({ ...entry, created_at: new Date().toISOString() });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
}

/* ============================================================================
   4. SEED 30 REALISTIC FINANCE PROFESSIONAL RESPONSES (For Testing / Demo)
   ============================================================================ */
function weightedPick(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

async function seedSampleData(count = 30) {
  const samples = Array.from({ length: count }, () => ({
    q1_role: weightedPick(QUESTIONS[0].options, [30, 25, 18, 17, 10]),
    q2_primary_factor: weightedPick(QUESTIONS[1].options, [28, 34, 18, 12, 8]),
    q3_financing_option: weightedPick(QUESTIONS[2].options, [32, 18, 16, 10, 24]),
    q4_interest_rate_strategy: weightedPick(QUESTIONS[3].options, [42, 14, 28, 16]),
    q5_repayment_metric: weightedPick(QUESTIONS[4].options, [38, 20, 22, 20]),
    q6_max_leverage: weightedPick(QUESTIONS[5].options, [24, 42, 26, 8]),
    q7_biggest_risk: weightedPick(QUESTIONS[6].options, [26, 28, 24, 12, 10]),
    q8_stress_test_freq: weightedPick(QUESTIONS[7].options, [40, 22, 24, 14]),
    created_at: new Date().toISOString(),
  }));

  if (supabaseClient) {
    const { error } = await supabaseClient
      .from("survey_responses")
      .insert(samples);
    if (!error) return refreshDashboard();
  }

  const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...samples, ...existing]));
  refreshDashboard();
}

async function clearAllData() {
  if (!confirm("Are you sure you want to clear locally stored survey responses?")) return;
  localStorage.removeItem(STORAGE_KEY);
  refreshDashboard();
}

/* ============================================================================
   5. ANALYTICS & AUTOMATED CONCLUSIONS ENGINE
   ============================================================================ */
function countByField(rows, field) {
  const counts = {};
  rows.forEach((row) => {
    const val = row[field] || "Unspecified";
    counts[val] = (counts[val] || 0) + 1;
  });
  return counts;
}

function getTopEntry(counts, total) {
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (!sorted.length) return { label: "N/A", count: 0, pct: 0 };
  const [label, count] = sorted[0];
  return { label, count, pct: total ? Math.round((count / total) * 100) : 0 };
}

function generateConclusions(rows) {
  const total = rows.length;
  if (total === 0) {
    return "No responses yet. Share your survey link on Facebook or click 'Seed Sample Data' to preview the automated analysis.";
  }

  const topFactor = getTopEntry(countByField(rows, "q2_primary_factor"), total);
  const topOption = getTopEntry(countByField(rows, "q3_financing_option"), total);
  const topRate = getTopEntry(countByField(rows, "q4_interest_rate_strategy"), total);
  const topMetric = getTopEntry(countByField(rows, "q5_repayment_metric"), total);
  const topRisk = getTopEntry(countByField(rows, "q7_biggest_risk"), total);

  return `
    Based on <strong>${total} finance industry responses</strong>, capital mobilization decisions are primarily driven by
    <strong>${topFactor.label}</strong> (${topFactor.pct}%), with respondents most frequently favoring
    <strong>${topOption.label}</strong> (${topOption.pct}%). To manage rate volatility,
    <strong>${topRate.pct}%</strong> prefer <strong>${topRate.label}</strong>, while
    <strong>${topMetric.label}</strong> (${topMetric.pct}%) serves as the leading repayment capacity benchmark.
    The dominant risk concern cited is <strong>${topRisk.label}</strong> (${topRisk.pct}%), indicating a disciplined,
    cash-flow-first approach to borrowing.
  `;
}

/* ============================================================================
   6. CSV EXPORT
   ============================================================================ */
async function exportCSV() {
  const rows = await loadResponses();
  if (!rows.length) {
    alert("No survey data to export yet.");
    return;
  }

  const headers = ["created_at", ...QUESTIONS.map((q) => q.id)];
  const csvLines = [
    headers.join(","),
    ...rows.map((r) =>
      headers
        .map((h) => `"${String(r[h] || "").replace(/"/g, '""')}"`)
        .join(",")
    ),
  ];

  const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `capital-mobilization-survey-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/* ============================================================================
   7. FORM SUBMISSION & CHART.JS DASHBOARD HOOKS
   ============================================================================ */
const chartInstances = {};

function renderBarChart(canvasId, title, counts) {
  const ctx = document.getElementById(canvasId);
  if (!ctx || typeof Chart === "undefined") return;

  if (chartInstances[canvasId]) {
    chartInstances[canvasId].destroy();
  }

  chartInstances[canvasId] = new Chart(ctx, {
    type: "bar",
    data: {
      labels: Object.keys(counts),
      datasets: [
        {
          label: "Responses",
          data: Object.values(counts),
          backgroundColor: "#2563eb",
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: { display: true, text: title },
      },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 } },
      },
    },
  });
}

async function refreshDashboard() {
  const rows = await loadResponses();
  const countEl = document.getElementById("response-count");
  if (countEl) countEl.textContent = rows.length;

  const summaryEl = document.getElementById("auto-conclusion");
  if (summaryEl) summaryEl.innerHTML = generateConclusions(rows);

  renderBarChart("chart-factor", "Primary Borrowing Factor", countByField(rows, "q2_primary_factor"));
  renderBarChart("chart-option", "Preferred Financing Option", countByField(rows, "q3_financing_option"));
  renderBarChart("chart-rate", "Interest Rate Strategy", countByField(rows, "q4_interest_rate_strategy"));
  renderBarChart("chart-risk", "Top Financial Risk", countByField(rows, "q7_biggest_risk"));
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("survey-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const entry = {};
      QUESTIONS.forEach((q) => {
        entry[q.id] = formData.get(q.id) || "";
      });
      await saveResponse(entry);
      form.reset();
      alert("Thank you! Your response has been recorded.");
      refreshDashboard();
    });
  }

  refreshDashboard();
});
