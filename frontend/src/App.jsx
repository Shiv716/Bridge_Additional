import React, { useState } from 'react';
import {
  Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement,
  Tooltip, Legend
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Upload, FileText, Shield, AlertTriangle, CheckCircle2, XCircle,
  Loader2, ChevronDown, ChevronRight, TrendingUp, DollarSign,
  PieChart, ArrowRight, Sparkles, Eye, Download, Users
} from 'lucide-react';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

// ─── Mock Portfolio Data ─────────────────────────────────────────────
const MOCK_PORTFOLIOS = [
  {
    id: 'margaret',
    name: 'Margaret Chen',
    age: 58,
    risk: 'Moderate',
    value: '£500,000',
    objective: 'Retirement income from age 65',
    data: JSON.stringify({
      client: { name: "Margaret Chen", age: 58, risk_profile: "Moderate", investment_objective: "Retirement income from age 65", annual_income: 72000, tax_status: "Higher rate taxpayer", isa_allowance_used: true, pension_contributions: 12000, dependents: "1 adult child (financially independent)", health: "Good health", experience: "10+ years investing" },
      holdings: [
        { fund: "Vanguard LifeStrategy 60% Equity", value: 185000, allocation_pct: 37.0, ocf: 0.22, sector: "Mixed Investment 40-85% Shares" },
        { fund: "Fundsmith Equity Fund", value: 95000, allocation_pct: 19.0, ocf: 0.94, sector: "Global" },
        { fund: "iShares Corporate Bond Index", value: 75000, allocation_pct: 15.0, ocf: 0.15, sector: "Sterling Corporate Bond" },
        { fund: "Royal London Short Duration Global Index Linked", value: 50000, allocation_pct: 10.0, ocf: 0.27, sector: "Global Inflation Linked Bond" },
        { fund: "L&G UK Property Fund", value: 45000, allocation_pct: 9.0, ocf: 0.72, sector: "UK Direct Property" },
        { fund: "Cash Reserve", value: 50000, allocation_pct: 10.0, ocf: 0, sector: "Cash" }
      ],
      total_value: 500000,
      performance: { "1yr_return_pct": 6.2, "3yr_annualised_pct": 4.8, "5yr_annualised_pct": 5.9 },
      last_review_date: "2025-09-15",
      adviser: "James Thornton, Thornton Wealth Management"
    }, null, 2)
  },
  {
    id: 'david',
    name: 'David Okonkwo',
    age: 34,
    risk: 'Adventurous',
    value: '£120,000',
    objective: 'House deposit in 5-7 years',
    data: JSON.stringify({
      client: { name: "David Okonkwo", age: 34, risk_profile: "Adventurous", investment_objective: "Long-term growth, house deposit in 5-7 years", annual_income: 55000, tax_status: "Basic rate taxpayer", isa_allowance_used: true, pension_contributions: 5500, dependents: "Partner (not married), no children", health: "Good health", experience: "3 years investing, moderate understanding" },
      holdings: [
        { fund: "Baillie Gifford American Fund", value: 42000, allocation_pct: 35.0, ocf: 0.51, sector: "North America" },
        { fund: "Scottish Mortgage Investment Trust", value: 30000, allocation_pct: 25.0, ocf: 0.34, sector: "Global" },
        { fund: "L&G Global Technology Index", value: 24000, allocation_pct: 20.0, ocf: 0.32, sector: "Technology" },
        { fund: "ARK Innovation ETF", value: 12000, allocation_pct: 10.0, ocf: 0.75, sector: "Technology" },
        { fund: "Bitcoin ETP (CoinShares Physical)", value: 12000, allocation_pct: 10.0, ocf: 0.98, sector: "Cryptocurrency" }
      ],
      total_value: 120000,
      performance: { "1yr_return_pct": 18.5, "3yr_annualised_pct": -2.1, "5yr_annualised_pct": 8.7 },
      last_review_date: "2025-11-02",
      adviser: "Sarah Williams, WillCo Financial Planning"
    }, null, 2)
  },
  {
    id: 'helen',
    name: 'Helen & Robert James',
    age: 67,
    risk: 'Cautious',
    value: '£400,000',
    objective: 'Income preservation in retirement',
    data: JSON.stringify({
      client: { name: "Helen & Robert James", age: 67, risk_profile: "Cautious", investment_objective: "Income preservation, minimise drawdown risk in retirement", annual_income: 28000, tax_status: "Basic rate taxpayer (pension income)", isa_allowance_used: true, pension_contributions: 0, dependents: "2 adult children, 4 grandchildren", health: "Robert has Type 2 diabetes, Helen in good health", experience: "20+ years, conservative approach" },
      holdings: [
        { fund: "Vanguard LifeStrategy 20% Equity", value: 120000, allocation_pct: 30.0, ocf: 0.22, sector: "Mixed Investment 0-35% Shares" },
        { fund: "SJP Balanced Managed Fund", value: 100000, allocation_pct: 25.0, ocf: 1.42, sector: "Mixed Investment 40-85% Shares" },
        { fund: "SJP Global Quality Fund", value: 60000, allocation_pct: 15.0, ocf: 1.38, sector: "Global" },
        { fund: "SJP Corporate Bond Fund", value: 80000, allocation_pct: 20.0, ocf: 1.15, sector: "Sterling Corporate Bond" },
        { fund: "Cash (SJP Cash Account)", value: 40000, allocation_pct: 10.0, ocf: 0, sector: "Cash" }
      ],
      total_value: 400000,
      performance: { "1yr_return_pct": 3.1, "3yr_annualised_pct": 1.9, "5yr_annualised_pct": 2.8 },
      last_review_date: "2025-06-20",
      adviser: "Mark Patterson, Patterson & Associates"
    }, null, 2)
  }
];

// ─── Helper Components ───────────────────────────────────────────────

function Badge({ status }) {
  const map = {
    'Suitable': 'badge-suitable',
    'Partially Suitable': 'badge-monitor',
    'Requires Attention': 'badge-action',
    'Unsuitable': 'badge-action',
    'Monitor': 'badge-monitor',
    'Action Required': 'badge-action',
    'Competitive': 'badge-suitable',
    'Acceptable': 'badge-suitable',
    'Elevated': 'badge-monitor',
    'Excessive': 'badge-action',
    'Low': 'badge-suitable',
    'Medium': 'badge-monitor',
    'High': 'badge-action',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${map[status] || 'badge-neutral'}`}>
      {status}
    </span>
  );
}

function CheckItem({ pass: passed, label, notes }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-white/5 last:border-0">
      {passed ? (
        <CheckCircle2 size={18} className="text-emerald-400 mt-0.5 shrink-0" />
      ) : (
        <XCircle size={18} className="text-red-400 mt-0.5 shrink-0" />
      )}
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-xs text-white mt-0.5">{notes}</p>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children, delay = 0 }) {
  return (
    <div className={`bg-[var(--bridge-card)] border border-[var(--bridge-border)] rounded-xl p-6 animate-fade-up delay-${delay}`}>
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-lg bg-[var(--bridge-accent-soft)] flex items-center justify-center">
          <Icon size={16} className="text-[var(--bridge-accent)]" />
        </div>
        <h3 className="text-base font-semibold text-white">{title}</h3>
      </div>
      {children}
    </div>
  );
}

// ─── Report View ─────────────────────────────────────────────────────

function ReportView({ report, sourceFile }) {
  const r = report;

  // Allocation chart
  const allocationData = {
    labels: r.holdings_analysis?.map(h => h.fund?.split(' ').slice(0, 3).join(' ')) || [],
    datasets: [{
      data: r.holdings_analysis?.map(h => h.allocation_pct) || [],
      backgroundColor: ['#4f8ff7', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#fb923c', '#38bdf8'],
      borderWidth: 0,
    }]
  };

  // Cost chart
  const costData = {
    labels: r.holdings_analysis?.map(h => h.fund?.split(' ').slice(0, 2).join(' ')) || [],
    datasets: [{
      label: 'OCF %',
      data: r.holdings_analysis?.map(h => h.ocf) || [],
      backgroundColor: r.holdings_analysis?.map(h =>
        h.ocf > 1 ? '#f87171' : h.ocf > 0.5 ? '#fbbf24' : '#34d399'
      ) || [],
      borderRadius: 6,
      borderWidth: 0,
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
    },
  };

  const barOptions = {
    ...chartOptions,
    scales: {
      x: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { display: false } },
      y: { ticks: { color: '#94a3b8', callback: v => v + '%' }, grid: { color: 'rgba(255,255,255,0.04)' } },
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="animate-fade-up">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-[var(--bridge-accent)] text-xs font-medium uppercase tracking-wider">Consumer Duty Suitability Report</p>
            <h2 className="text-2xl font-serif text-white mt-1">{r.client_name}</h2>
          </div>
          <Badge status={r.suitability_rating} />
        </div>
        <p className="text-sm text-white leading-relaxed">{r.executive_summary}</p>
        <div className="flex gap-4 mt-3 text-xs text-white">
          <span>Report: {r.report_date}</span>
          <span>Source: {sourceFile}</span>
        </div>
      </div>

      {/* Risk Alignment */}
      <Section icon={Shield} title="Risk Alignment" delay={1}>
        <div className="grid grid-cols-3 gap-4 mb-3">
          <div>
            <p className="text-xs text-white">Stated Profile</p>
            <p className="text-sm font-medium text-white">{r.risk_alignment?.stated_profile}</p>
          </div>
          <div>
            <p className="text-xs text-white">Assessed Profile</p>
            <p className="text-sm font-medium text-white">{r.risk_alignment?.assessed_profile}</p>
          </div>
          <div>
            <p className="text-xs text-white">Aligned</p>
            <p className="text-sm font-medium">
              {r.risk_alignment?.aligned ? (
                <span className="text-emerald-400">Yes</span>
              ) : (
                <span className="text-red-400">No — Mismatch</span>
              )}
            </p>
          </div>
        </div>
        <p className="text-sm text-white">{r.risk_alignment?.commentary}</p>
      </Section>

      {/* Holdings + Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Section icon={PieChart} title="Portfolio Allocation" delay={2}>
          <div className="w-full max-w-[250px] mx-auto">
            <Doughnut data={allocationData} options={{ ...chartOptions, cutout: '65%', plugins: { legend: { display: true, position: 'bottom', labels: { color: '#ffffff', font: { size: 10 }, padding: 8, usePointStyle: true, pointStyle: 'circle' } } } }} />
          </div>
        </Section>

        <Section icon={DollarSign} title="Fund Costs (OCF)" delay={2}>
          <Bar data={costData} options={barOptions} />
          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-white">Weighted OCF: <span className="text-white font-medium">{r.cost_analysis?.weighted_ocf}%</span></p>
            <Badge status={r.cost_analysis?.cost_rating} />
          </div>
          <p className="text-xs text-white mt-1">{r.cost_analysis?.commentary}</p>
        </Section>
      </div>

      {/* Holdings Table */}
      <Section icon={FileText} title="Holdings Analysis" delay={3}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-white uppercase tracking-wider border-b border-white/5">
                <th className="py-2 pr-4">Fund</th>
                <th className="py-2 pr-4">Value</th>
                <th className="py-2 pr-4">Alloc</th>
                <th className="py-2 pr-4">OCF</th>
                <th className="py-2 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {r.holdings_analysis?.map((h, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="py-3 pr-4">
                    <p className="text-white font-medium text-xs">{h.fund}</p>
                    <p className="text-white text-xs mt-0.5">{h.rationale}</p>
                  </td>
                  <td className="py-3 pr-4 text-white text-xs">£{h.value?.toLocaleString()}</td>
                  <td className="py-3 pr-4 text-white text-xs">{h.allocation_pct}%</td>
                  <td className="py-3 pr-4 text-white text-xs">{h.ocf}%</td>
                  <td className="py-3 pr-4"><Badge status={h.assessment} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Concentration Risks */}
      {r.concentration_risks?.length > 0 && (
        <Section icon={AlertTriangle} title="Concentration Risks" delay={4}>
          <div className="space-y-3">
            {r.concentration_risks.map((risk, i) => (
              <div key={i} className="flex items-start gap-3">
                <Badge status={risk.severity} />
                <div>
                  <p className="text-sm text-white">{risk.risk}</p>
                  <p className="text-xs text-white mt-0.5">{risk.recommendation}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Consumer Duty Checklist */}
      <Section icon={Shield} title="Consumer Duty Compliance" delay={4}>
        <CheckItem pass={r.consumer_duty_checklist?.acting_in_good_faith?.pass} label="Acting in Good Faith" notes={r.consumer_duty_checklist?.acting_in_good_faith?.notes} />
        <CheckItem pass={r.consumer_duty_checklist?.avoiding_foreseeable_harm?.pass} label="Avoiding Foreseeable Harm" notes={r.consumer_duty_checklist?.avoiding_foreseeable_harm?.notes} />
        <CheckItem pass={r.consumer_duty_checklist?.enabling_financial_objectives?.pass} label="Enabling Financial Objectives" notes={r.consumer_duty_checklist?.enabling_financial_objectives?.notes} />
        <CheckItem pass={r.consumer_duty_checklist?.fair_value?.pass} label="Fair Value Assessment" notes={r.consumer_duty_checklist?.fair_value?.notes} />
      </Section>

      {/* Recommendations */}
      <Section icon={TrendingUp} title="Recommendations" delay={5}>
        <div className="space-y-3">
          {r.recommendations?.map((rec, i) => (
            <div key={i} className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0">
              <Badge status={rec.priority} />
              <div>
                <p className="text-sm text-white font-medium">{rec.action}</p>
                <p className="text-xs text-white mt-0.5">{rec.rationale}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Adviser Notes */}
      {r.adviser_notes && (
        <div className="animate-fade-up delay-5 bg-[var(--bridge-accent-soft)] border border-[rgba(79,143,247,0.2)] rounded-xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <Eye size={14} className="text-[var(--bridge-accent)]" />
            <p className="text-xs font-medium text-[var(--bridge-accent)] uppercase tracking-wider">Adviser Notes (not client-facing)</p>
          </div>
          <p className="text-sm text-white leading-relaxed">{r.adviser_notes}</p>
        </div>
      )}
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────

export default function App() {
  const [report, setReport] = useState(null);
  const [sourceFile, setSourceFile] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  const analyseFile = async (file) => {
    setLoading(true);
    setError('');
    setReport(null);
    setSourceFile(file.name);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/analyse', { method: 'POST', body: formData });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Analysis failed');
      }
      const data = await res.json();
      setReport(data.report);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const analyseMock = async (portfolio) => {
    setLoading(true);
    setError('');
    setReport(null);
    setSourceFile(`${portfolio.name} (demo)`);

    try {
      const res = await fetch('/api/analyse-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: portfolio.data }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Analysis failed');
      }
      const data = await res.json();
      setReport(data.report);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) analyseFile(file);
  };

  const reset = () => {
    setReport(null);
    setSourceFile('');
    setError('');
  };

  return (
    <div className="min-h-screen grain">
      {/* Nav */}
      <nav className="border-b border-[var(--bridge-border)] px-6 py-5 relative z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
         <a href="https://bridgeii.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
              <img src="/logo.png" alt="Bridge" className="h-10 w-13 rounded-lg" />
          <div>
            <h1 className="text-base font-semibold text-white tracking-tight">Bridge</h1>
            <p className="text-[10px] text-white -mt-0.5 tracking-widest uppercase">Investment Intelligence</p>
          </div>
        </a>
          <div className="flex items-center gap-4">
            {report && (
              <button onClick={reset} className="text-xs text-[var(--bridge-accent)] hover:text-white transition-colors">
                ← New Analysis
              </button>
            )}
            <span className="text-xs text-white">AI Adviser Assistant</span>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8 relative z-10">
        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-16 h-16 rounded-2xl bg-[var(--bridge-accent-soft)] flex items-center justify-center pulse-ring mb-6">
              <Sparkles size={24} className="text-[var(--bridge-accent)]" />
            </div>
            <p className="text-lg font-medium text-white">Analysing portfolio...</p>
            <p className="text-sm text-white mt-2">Claude is generating your Consumer Duty suitability report</p>
            <div className="flex gap-1 mt-6">
              {[0, 1, 2].map(i => (
                <div key={i} className="w-2 h-2 rounded-full bg-[var(--bridge-accent)]" style={{
                  animation: 'pulse 1.4s ease-in-out infinite',
                  animationDelay: `${i * 0.2}s`
                }} />
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5 mb-6">
            <p className="text-red-400 text-sm font-medium">Analysis Failed</p>
            <p className="text-red-400 text-xs mt-1">{error}</p>
            <button onClick={reset} className="mt-3 text-xs text-red-400 underline">Try again</button>
          </div>
        )}

        {/* Upload / Selection Screen */}
        {!report && !loading && (
          <div className="space-y-8">
            {/* Hero */}
            <div className="text-center py-8 animate-fade-up">
              <p className="text-xs text-[var(--bridge-accent)] font-medium uppercase tracking-widest mb-3">AI Adviser Assistant</p>
              <h2 className="text-4xl font-serif text-white">Consumer Duty<br />Suitability Reports</h2>
              <p className="text-base text-white mt-4 max-w-lg mx-auto">
                Upload a client portfolio and get an instant FCA-aligned suitability assessment — powered by Claude.
              </p>
            </div>

            {/* Upload Zone */}
            <div
              className={`drop-zone rounded-2xl p-12 text-center max-w-2xl mx-auto animate-fade-up delay-1 ${dragging ? 'active' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <Upload className="mx-auto text-[var(--bridge-accent)] mb-4" size={32} />
              <p className="text-white text-sm mb-3">Drop a client portfolio file here</p>
              <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--bridge-accent)] text-white rounded-lg text-sm font-medium cursor-pointer hover:bg-[#3d7de5] transition-colors">
                <FileText size={16} />
                Upload Portfolio
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.docx,.xlsx,.csv,.txt,.json"
                  onChange={e => e.target.files[0] && analyseFile(e.target.files[0])}
                />
              </label>
              <p className="text-xs text-white mt-3">PDF, DOCX, XLSX, CSV, TXT, JSON</p>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 max-w-2xl mx-auto animate-fade-up delay-2">
              <div className="flex-1 h-px bg-white/5"></div>
              <span className="text-xs text-white uppercase tracking-wider">or try a demo</span>
              <div className="flex-1 h-px bg-white/5"></div>
            </div>

            {/* Mock Portfolios */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto animate-fade-up delay-3">
              {MOCK_PORTFOLIOS.map(p => (
                <button
                  key={p.id}
                  onClick={() => analyseMock(p)}
                  className="bg-[var(--bridge-card)] border border-[var(--bridge-border)] rounded-xl p-5 text-left hover:border-[var(--bridge-accent)]/30 hover:bg-[var(--bridge-accent-soft)] transition-all group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
                      <Users size={16} className="text-white group-hover:text-[var(--bridge-accent)] transition-colors" />
                    </div>
                    <ArrowRight size={14} className="text-white group-hover:text-[var(--bridge-accent)] transition-colors" />
                  </div>
                  <p className="text-sm font-medium text-white">{p.name}</p>
                  <p className="text-xs text-white mt-0.5">Age {p.age} · {p.risk} · {p.value}</p>
                  <p className="text-xs text-white mt-2">{p.objective}</p>
                </button>
              ))}
            </div>

            {/* Footer info */}
            <div className="text-center py-4 animate-fade-up delay-4">
              <p className="text-xs text-white">
                Built for the Claude Hackathon @ Imperial College London · Track 3: Economic Empowerment
              </p>
            </div>
          </div>
        )}

        {/* Report View */}
        {report && !loading && (
          <ReportView report={report} sourceFile={sourceFile} />
        )}
      </main>
    </div>
  );
}
