"use client";

import { useState, useEffect } from "react";
import {
  Sparkles,
  Moon,
  Sun,
  Loader2,
  FileText,
  ShieldCheck,
  Gift,
  ExternalLink,
  ClipboardList,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
  Copy,
  Check,
  Download,
} from "lucide-react";

import { generateGovernmentSchemeReport } from "../lib/reportGenerator";

const initialForm = {
  name: "",
  age: "",
  gender: "",
  state: "",
  district: "",
  occupation: "",
  income: "",
  education: "",
  category: "",
  disability: "No",
  farmer: "No",
  student: "No",
  businessOwner: "No",
};

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
  "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi", "Jammu and Kashmir", "Other",
];

export default function Home() {
  const [dark, setDark] = useState(false);
  const [stage, setStage] = useState("hero"); // hero | form | loading | results | error
  const [form, setForm] = useState(initialForm);
  const [schemes, setSchemes] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const update = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStage("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Something went wrong. Please try again.");
        setStage("error");
        return;
      }
      const newSchemes = data.schemes || [];
      setSchemes(newSchemes);
      setStage("results");
    } catch (err) {
      setErrorMsg("Could not reach the server. Check your connection and try again.");
      setStage("error");
    }
  };

  const downloadPdf = () => {
    generateGovernmentSchemeReport({
      user: {
        name: form.name,
        age: form.age,
        gender: form.gender,
        occupation: form.occupation,
        income: form.income,
        state: form.state,
        category: form.category,
      },
      generatedAt: new Date().toLocaleDateString(),
      schemes: schemes,
      disclaimer: "This report is AI-generated. Verify eligibility and scheme details from the official government website before applying.",
    });
  };

  return (
    <main className="min-h-screen">
      {/* Top bar */}
      <header className="sticky top-0 z-20 backdrop-blur bg-white/70 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2 font-bold text-lg">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            GovAI
          </div>
          <button
            onClick={() => setDark((d) => !d)}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            aria-label="Toggle dark mode"
          >
            {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {stage === "hero" && (
        <section className="max-w-4xl mx-auto px-6 pt-20 pb-24 text-center animate-fade-in">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 mb-6">
            <Sparkles className="w-3.5 h-3.5" /> AI-Powered · Built for Idea2Impact 2026
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-5">
            Find every government scheme <br className="hidden sm:block" />
            you're actually eligible for.
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto mb-10">
            Millions of Indians qualify for welfare schemes they've never heard of.
            Tell GovAI about your situation — it explains eligibility, benefits,
            documents, and how to apply, in plain language.
          </p>
          <button
            onClick={() => setStage("form")}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-500 to-brand-700 hover:from-brand-600 hover:to-brand-800 text-white font-semibold px-8 py-4 rounded-2xl shadow-lg shadow-brand-500/30 transition hover:-translate-y-0.5"
          >
            Find My Government Schemes <ArrowRight className="w-5 h-5" />
          </button>


          <div className="grid sm:grid-cols-3 gap-4 mt-16 text-left">
            {[
              { icon: ShieldCheck, title: "No hallucinated schemes", desc: "AI is instructed to flag uncertainty instead of inventing facts." },
              { icon: Gift, title: "Personalized matches", desc: "Recommendations tailored to income, category, state & occupation." },
              { icon: ClipboardList, title: "Step-by-step guidance", desc: "Documents, eligibility & how to apply — all in one place." },
            ].map((f, i) => (
              <div key={i} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 card-hover">
                <f.icon className="w-6 h-6 text-brand-600 mb-3" />
                <h3 className="font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {stage === "form" && (
        <section className="max-w-2xl mx-auto px-6 py-14 animate-slide-up">
          <h2 className="text-2xl font-bold mb-1">Tell us about yourself</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8 text-sm">
            This stays on this device only — used just to generate your recommendations.
          </p>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Full Name" required>
                <input required value={form.name} onChange={update("name")} className="input" placeholder="e.g. Ajay Kumar" />
              </Field>
              <Field label="Age" required>
                <input required type="number" min="0" value={form.age} onChange={update("age")} className="input" placeholder="e.g. 24" />
              </Field>
              <Field label="Gender" required>
                <select required value={form.gender} onChange={update("gender")} className="input">
                  <option value="">Select</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </Field>
              <Field label="State" required>
                <select required value={form.state} onChange={update("state")} className="input">
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="District (optional)">
                <input value={form.district} onChange={update("district")} className="input" placeholder="e.g. Madurai" />
              </Field>
              <Field label="Occupation" required>
                <input required value={form.occupation} onChange={update("occupation")} className="input" placeholder="e.g. Daily wage worker" />
              </Field>
              <Field label="Annual Income (₹)" required>
                <input required type="number" min="0" value={form.income} onChange={update("income")} className="input" placeholder="e.g. 120000" />
              </Field>
              <Field label="Education" required>
                <select required value={form.education} onChange={update("education")} className="input">
                  <option value="">Select</option>
                  <option>Below 10th</option>
                  <option>10th Pass</option>
                  <option>12th Pass</option>
                  <option>Diploma</option>
                  <option>Graduate</option>
                  <option>Postgraduate</option>
                </select>
              </Field>
              <Field label="Category" required>
                <select required value={form.category} onChange={update("category")} className="input">
                  <option value="">Select</option>
                  <option>General</option>
                  <option>OBC</option>
                  <option>SC</option>
                  <option>ST</option>
                </select>
              </Field>
              <Field label="Disability Status">
                <select value={form.disability} onChange={update("disability")} className="input">
                  <option>No</option>
                  <option>Yes</option>
                </select>
              </Field>
              <Field label="Are you a Farmer?">
                <select value={form.farmer} onChange={update("farmer")} className="input">
                  <option>No</option>
                  <option>Yes</option>
                </select>
              </Field>
              <Field label="Are you a Student?">
                <select value={form.student} onChange={update("student")} className="input">
                  <option>No</option>
                  <option>Yes</option>
                </select>
              </Field>
              <Field label="Business Owner?">
                <select value={form.businessOwner} onChange={update("businessOwner")} className="input">
                  <option>No</option>
                  <option>Yes</option>
                </select>
              </Field>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-brand-500 to-brand-700 hover:from-brand-600 hover:to-brand-800 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-brand-500/30 transition"
            >
              Get My Recommendations <Sparkles className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {stage === "loading" && (
        <section className="max-w-5xl mx-auto px-6 py-14 animate-pulse">
          <div className="text-center mb-10 max-w-xl mx-auto">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-brand-600" />
            <p className="font-semibold text-lg">Analyzing your profile against Indian government schemes…</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">This usually takes a few seconds.</p>
          </div>
          <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
            <div className="h-7 w-48 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
                  <div className="h-6 w-2/3 bg-slate-200 dark:bg-slate-800 rounded-lg mt-1" />
                </div>
                <div className="space-y-4">
                  {[1, 2, 3].map((j) => (
                    <div key={j} className="space-y-2">
                      <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
                      <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                    </div>
                  ))}
                </div>
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="space-y-1.5">
                    <div className="h-3 w-1/2 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-3 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
                  </div>
                </div>
                <div className="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded-lg pt-1" />
              </div>
            ))}
          </div>
        </section>
      )}

      {stage === "error" && (
        <section className="max-w-xl mx-auto px-6 py-24 text-center">
          <AlertTriangle className="w-10 h-10 mx-auto mb-5 text-amber-500" />
          <p className="font-medium mb-2">{errorMsg}</p>
          <button onClick={() => setStage("form")} className="mt-4 inline-flex items-center gap-2 text-brand-600 font-semibold">
            <RotateCcw className="w-4 h-4" /> Try again
          </button>
        </section>
      )}

      {stage === "results" && (
        <section className="max-w-5xl mx-auto px-6 py-14 animate-slide-up">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
            <h2 className="text-2xl font-bold">Recommended for {form.name || "you"}</h2>
            <div className="flex items-center gap-4">
              {schemes.length > 0 && (
                <button
                  onClick={downloadPdf}
                  className="text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition shadow shadow-brand-500/10"
                >
                  <Download className="w-4 h-4" /> Download Report
                </button>
              )}
              <button
                onClick={() => { setStage("form"); setSchemes([]); }}
                className="text-sm font-semibold text-brand-600 flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" /> Edit profile
              </button>
            </div>
          </div>

          {schemes.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400">No confident matches found. Try adjusting your details.</p>
          ) : (
            <div id="results-container" className="space-y-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-900/50">
              <div className="border-b pb-4 border-slate-200 dark:border-slate-800">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">GovAI Welfare Scheme Report</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Prepared for: <span className="font-semibold">{form.name}</span> · Date: {new Date().toLocaleDateString()}
                </p>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {schemes.map((s, i) => (
                  <SchemeCard key={i} scheme={s} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium mb-1.5 inline-block">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function SchemeCard({ scheme }) {
  const [copied, setCopied] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);

  const conf = scheme.confidence || "High";
  const badgeColors = {
    High: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/55 dark:border-emerald-900/30",
    Medium: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/55 dark:border-amber-900/30",
    Low: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-350 border border-slate-200 dark:border-slate-700/50",
  };
  const currentBadgeColor = badgeColors[conf] || badgeColors.High;

  const handleCopy = async () => {
    const textToCopy = `Scheme Name: ${scheme.name}
Confidence: ${conf}
Why Recommended: ${scheme.why_recommended}
Eligibility: ${scheme.eligibility}
Benefits: ${scheme.benefits}
Required Documents: ${scheme.documents?.join(", ") || "None"}
How to Apply: ${scheme.application_process}
Official Portal: ${scheme.official_portal || "N/A"}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const submitChat = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoadingChat(true);
    setAnswer("");
    try {
      const res = await fetch("/api/followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheme, question }),
      });
      const data = await res.json();
      if (res.ok) {
        setAnswer(data.answer);
      } else {
        setAnswer(data.error || "Failed to get response.");
      }
    } catch (err) {
      setAnswer("Could not reach the server.");
    } finally {
      setLoadingChat(false);
    }
  };

  return (
    <div className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 card-hover flex flex-col justify-between">
      <div>
        {/* Copy Button & Toast */}
        <div className="absolute top-4 right-4 flex items-center gap-1.5 z-10">
          {copied && (
            <span className="text-xs bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 px-2 py-1 rounded shadow animate-fade-in">
              Copied!
            </span>
          )}
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-450 transition"
            title="Copy scheme details"
          >
            {copied ? <Check className="w-4 h-4 text-brand-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex items-start gap-3 mb-4 pr-10">
          <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-brand-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg leading-snug flex flex-wrap items-center gap-2">
              <span>{scheme.name}</span>
              <span className={`text-[10px] tracking-wide uppercase font-bold px-2 py-0.5 rounded-full ${currentBadgeColor}`}>
                {conf} Eligibility
              </span>
            </h3>
          </div>
        </div>

        <Detail icon={Sparkles} label="Why recommended" text={scheme.why_recommended} />
        <Detail icon={ShieldCheck} label="Eligibility" text={scheme.eligibility} />
        <Detail icon={Gift} label="Benefits" text={scheme.benefits} />

        {scheme.documents?.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-455 mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Required Documents
            </p>
            <ul className="text-sm space-y-1 list-disc list-inside text-slate-700 dark:text-slate-300">
              {scheme.documents.map((d, i) => <li key={i}>{d}</li>)}
            </ul>
          </div>
        )}

        <Detail icon={ClipboardList} label="How to apply" text={scheme.application_process} />
      </div>

      <div>
        {scheme.official_portal && (
          <a
            href={scheme.official_portal.startsWith("http") ? scheme.official_portal : `https://${scheme.official_portal}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 mt-2 mb-4 transition"
          >
            Official Portal <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}

        {/* Follow-up Chat Section */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-450 mb-2.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-500" /> Ask a follow-up
          </p>

          {loadingChat ? (
            <div className="flex items-center gap-1.5 py-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              <span className="ml-1">AI is thinking...</span>
            </div>
          ) : (
            <form onSubmit={submitChat} className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. Is there any age limit?"
                className="flex-1 min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-brand-400 transition"
                required
              />
              <button
                type="submit"
                className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl px-3 py-2 text-xs font-semibold transition shrink-0"
              >
                Ask
              </button>
            </form>
          )}

          {answer && (
            <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs text-slate-700 dark:text-slate-300 leading-relaxed border border-slate-100 dark:border-slate-850/80 animate-fade-in">
              {answer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Detail({ icon: Icon, label, text }) {
  if (!text) return null;
  return (
    <div className="mb-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1 flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5" /> {label}
      </p>
      <p className="text-sm text-slate-700 dark:text-slate-300">{text}</p>
    </div>
  );
}
