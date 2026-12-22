import { useRef, useState } from "react";
import { api } from "../api";
import {
  displayAnswer,
  formatIncome,
  formatStatus,
  friendlyError,
  statusBadgeClass,
} from "../utils";

const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
  "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra",
  "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi",
];

const OCCUPATIONS = [
  "Farmer", "Student", "Self Employed", "Private Employee",
  "Government Employee", "Unemployed", "Business", "Other",
];

const CATEGORIES = ["General", "OBC", "SC", "ST", "EWS"];

const INITIAL_FORM = {
  fullName: "",
  age: "",
  gender: "",
  state: "",
  district: "",
  occupation: "",
  annualFamilyIncome: "",
  category: "",
  area: "",
  isFarmer: "false",
  disabilityStatus: "false",
  hasAgriculturalLand: "unknown",
  isBpl: "unknown",
  hasExistingLpgConnection: "unknown",
  ayushmanBeneficiaryStatus: "unknown",
};

const REQUIRED_FIELDS = [
  "fullName", "age", "gender", "state", "district", "occupation",
  "annualFamilyIncome", "category", "area",
];

const FIELD_LABELS = {
  fullName: "Full name",
  age: "Age",
  gender: "Gender",
  state: "State",
  district: "District",
  occupation: "Occupation",
  annualFamilyIncome: "Annual family income",
  category: "Category",
  area: "Area type",
};

function parseProfile(raw, fallback) {
  let profile = raw ?? fallback;
  if (typeof profile === "string") {
    try {
      profile = JSON.parse(profile);
    } catch {
      profile = fallback;
    }
  }
  return profile;
}

function validateForm(form) {
  const errors = {};
  for (const field of REQUIRED_FIELDS) {
    if (!String(form[field] ?? "").trim()) {
      errors[field] = `${FIELD_LABELS[field]} is required.`;
    }
  }
  if (!errors.age) {
    const age = Number(form.age);
    if (!Number.isInteger(age) || age < 1 || age > 120) {
      errors.age = "Age must be a whole number between 1 and 120.";
    }
  }
  if (!errors.annualFamilyIncome) {
    const income = Number(form.annualFamilyIncome);
    if (!Number.isFinite(income) || income < 0) {
      errors.annualFamilyIncome = "Income must be a non-negative number.";
    }
  }
  return errors;
}

function IconUpload() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="M17 8l-5-5-5 5M12 3v12" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}

function IconAlert() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  );
}

function IconExternal() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6M10 14L21 3" />
    </svg>
  );
}

function Field({ label, required, error, children }) {
  return (
    <div className="form-field">
      <label>
        {label} {required && <span className="req">*</span>}
      </label>
      {children}
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}

export default function FindSchemes({ initialTab = "manual" }) {
  const [tab, setTab] = useState(initialTab);
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [results, setResults] = useState(null);
  const [profile, setProfile] = useState(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const reset = () => {
    setResults(null);
    setProfile(null);
    setTotal(0);
    setError("");
    setErrors({});
  };

  const switchTab = (next) => {
    setTab(next);
    reset();
  };

  const onFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const onFilePicked = (selected) => {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setError("Please select a PDF file.");
      reset();
      return;
    }
    setFile(selected);
    reset();
  };

  const runManualAnalysis = async () => {
    setLoading(true);
    reset();
    setErrors({});

    const payload = {
      ...form,
      age: Number(form.age),
      annualFamilyIncome: Number(form.annualFamilyIncome),
      isFarmer: form.isFarmer === "true",
      disabilityStatus: form.disabilityStatus === "true",
    };

    try {
      const data = await api.analyzeForm(payload);
      if (data.success === false) {
        throw new Error(data.error || "Analysis failed.");
      }
      setProfile(parseProfile(data.profile, payload));
      setResults(data.recommendations || []);
      setTotal(data.totalRecommendations ?? (data.recommendations || []).length);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    const validation = validateForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      setError("Please fix the highlighted fields and try again.");
      return;
    }
    await runManualAnalysis();
  };

  const handlePdfAnalyze = async () => {
    if (!file) {
      setError("Please select your profile PDF first.");
      return;
    }
    setLoading(true);
    reset();
    try {
      const data = await api.analyzePdf(file);
      if (data.success === false) {
        throw new Error(data.error || "Analysis failed.");
      }
      setProfile(parseProfile(data.profile, null));
      setResults(data.recommendations || []);
      setTotal(
        data.totalRecommendations ?? (data.recommendations || []).length
      );
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const retryAnalysis = () => {
    if (tab === "manual") {
      if (Object.keys(validateForm(form)).length === 0) {
        runManualAnalysis();
      }
    } else {
      handlePdfAnalyze();
    }
  };

  const startOver = () => {
    reset();
    setFile(null);
    setForm(INITIAL_FORM);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div>
      <div className="page-header">
        <h1>Find Schemes</h1>
        <p>
          Enter your details manually or upload a profile PDF. The AI
          evaluates your profile against every scheme in the catalog.
        </p>
      </div>

      <div className="card">
        <div className="row-between mb-16">
          <h3 className="card-title" style={{ margin: 0 }}>
            Get started
          </h3>
          <div className="tabs">
            <button
              className={`tab ${tab === "manual" ? "active" : ""}`}
              onClick={() => switchTab("manual")}
            >
              Manual Entry
            </button>
            <button
              className={`tab ${tab === "pdf" ? "active" : ""}`}
              onClick={() => switchTab("pdf")}
            >
              Upload PDF
            </button>
          </div>
        </div>

        {tab === "manual" ? (
          <form onSubmit={handleManualSubmit} noValidate>
            <div className="form-grid">
              <div className="form-section-title">Personal details</div>

              <Field label="Full name" required error={errors.fullName}>
                <input
                  name="fullName"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={onFormChange}
                  required
                  aria-invalid={!!errors.fullName}
                />
              </Field>
              <Field label="Age" required error={errors.age}>
                <input
                  type="number"
                  name="age"
                  min="1"
                  max="120"
                  placeholder="e.g. 30"
                  value={form.age}
                  onChange={onFormChange}
                  required
                  aria-invalid={!!errors.age}
                />
              </Field>
              <Field label="Gender" required error={errors.gender}>
                <select name="gender" value={form.gender} onChange={onFormChange} required aria-invalid={!!errors.gender}>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </Field>
              <Field label="Are you a farmer?" required>
                <select name="isFarmer" value={form.isFarmer} onChange={onFormChange} required>
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </Field>
              <Field label="Person with disability?" required>
                <select name="disabilityStatus" value={form.disabilityStatus} onChange={onFormChange} required>
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </Field>

              <div className="form-section-title">Location &amp; work</div>

              <Field label="State" required error={errors.state}>
                <select name="state" value={form.state} onChange={onFormChange} required aria-invalid={!!errors.state}>
                  <option value="">Select state</option>
                  {STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="District" required error={errors.district}>
                <input
                  name="district"
                  placeholder="e.g. Lucknow"
                  value={form.district}
                  onChange={onFormChange}
                  required
                  aria-invalid={!!errors.district}
                />
              </Field>
              <Field label="Occupation" required error={errors.occupation}>
                <select name="occupation" value={form.occupation} onChange={onFormChange} required aria-invalid={!!errors.occupation}>
                  <option value="">Select occupation</option>
                  {OCCUPATIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </Field>
              <Field label="Area type" required error={errors.area}>
                <select name="area" value={form.area} onChange={onFormChange} required aria-invalid={!!errors.area}>
                  <option value="">Select area</option>
                  <option value="Rural">Rural</option>
                  <option value="Urban">Urban</option>
                </select>
              </Field>

              <div className="form-section-title">Income &amp; category</div>

              <Field label="Annual family income (₹)" required error={errors.annualFamilyIncome}>
                <input
                  type="number"
                  name="annualFamilyIncome"
                  min="0"
                  placeholder="e.g. 150000"
                  value={form.annualFamilyIncome}
                  onChange={onFormChange}
                  required
                  aria-invalid={!!errors.annualFamilyIncome}
                />
              </Field>
              <Field label="Category" required error={errors.category}>
                <select name="category" value={form.category} onChange={onFormChange} required aria-invalid={!!errors.category}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </Field>

              <div className="form-section-title">Additional details (optional)</div>

              <Field label="Do you / family own agricultural land?">
                <select name="hasAgriculturalLand" value={form.hasAgriculturalLand} onChange={onFormChange}>
                  <option value="unknown">Not sure / Not provided</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </Field>
              <Field label="Eligible poor / BPL household?">
                <select name="isBpl" value={form.isBpl} onChange={onFormChange}>
                  <option value="unknown">Not sure / Not provided</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </Field>
              <Field label="Existing LPG connection?">
                <select name="hasExistingLpgConnection" value={form.hasExistingLpgConnection} onChange={onFormChange}>
                  <option value="unknown">Not sure / Not provided</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </Field>
              <Field label="Ayushman Bharat PM-JAY beneficiary?">
                <select name="ayushmanBeneficiaryStatus" value={form.ayushmanBeneficiaryStatus} onChange={onFormChange}>
                  <option value="unknown">Not checked / Not sure</option>
                  <option value="true">Yes, verified</option>
                  <option value="false">No / Not listed</option>
                </select>
              </Field>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                  {loading ? <><span className="spinner" /> Analyzing…</> : "Find My Schemes"}
                </button>
                {results !== null && (
                  <button type="button" className="btn btn-ghost" onClick={startOver}>
                    Start over
                  </button>
                )}
              </div>
            </div>

            <p className="muted small mt-16">
              Your details are sent to the backend for eligibility
              evaluation. This is a preliminary assessment, not
              official approval.
            </p>
          </form>
        ) : (
          <div>
            <label
              className="file-picker"
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                onFilePicked(e.dataTransfer.files?.[0]);
              }}
              style={dragOver ? { borderColor: "var(--primary)", background: "var(--primary-soft)" } : undefined}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => onFilePicked(e.target.files?.[0])}
              />
              <div className="icon"><IconUpload /></div>
              <div style={{ fontWeight: 600, color: "var(--text)", fontSize: 15 }}>
                {file ? "PDF selected" : "Drop a PDF here or click to browse"}
              </div>
              {file ? (
                <>
                  <div className="file-name">{file.name}</div>
                  <div className="file-meta">
                    {(file.size / 1024).toFixed(1)} KB
                  </div>
                </>
              ) : (
                <div className="file-meta">
                  Profile documents containing personal details, income and
                  occupation information
                </div>
              )}
            </label>

            <div className="form-actions" style={{ marginTop: 16 }}>
              <button
                className="btn btn-primary btn-lg"
                onClick={handlePdfAnalyze}
                disabled={loading || !file}
              >
                {loading ? <><span className="spinner" /> Analyzing profile…</> : "Analyze My Profile"}
              </button>
              {results !== null && (
                <button type="button" className="btn btn-ghost" onClick={startOver}>
                  Start over
                </button>
              )}
            </div>
          </div>
        )}

        {loading && (
          <div className="analysis-status">
            <span className="spinner" />
            <div>
              <h4>Analyzing your profile…</h4>
              <p>
                The AI is checking every scheme in the catalog against
                your details. This can take up to a minute — please keep
                this page open.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            <IconAlert />
            <span className="alert-body">
              {error}{" "}
              <button className="expand-btn" onClick={retryAnalysis}>
                Retry
              </button>
            </span>
          </div>
        )}
      </div>

      {results !== null && (
        <div style={{ marginTop: 22 }}>
          {profile && <ProfileSummary profile={profile} />}

          <div className="row-between mb-16 mt-16">
            <h3 className="card-title" style={{ margin: 0 }}>
              Recommendations
              <span className="badge badge-neutral">{total} found</span>
            </h3>
          </div>

          {results.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="icon"><IconSearch /></div>
                <h3>No recommendations</h3>
                <p>
                  No schemes matched this profile. Try adjusting the
                  details or uploading a more complete document.
                </p>
                <button type="button" className="btn btn-secondary" onClick={startOver}>
                  Start over
                </button>
              </div>
            </div>
          ) : (
            <div className="scheme-grid">
              {results.map((scheme, i) => (
                <RecommendationCard key={i} scheme={scheme} index={i} />
              ))}
            </div>
          )}

          <div className="alert alert-info mt-16">
            <IconAlert />
            <span className="alert-body">
              These recommendations are preliminary and do not guarantee
              eligibility or approval. Confirm the latest rules with the
              relevant government department before applying.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileSummary({ profile }) {
  const items = [
    ["Name", profile.fullName],
    ["Age", profile.age],
    ["Gender", profile.gender],
    ["State", profile.state],
    ["District", profile.district],
    ["Occupation", profile.occupation],
    ["Income", formatIncome(profile.annualFamilyIncome)],
    ["Category", profile.category],
    ["Area", profile.area],
    ["Farmer", displayAnswer(profile.isFarmer)],
    ["Disability", displayAnswer(profile.disabilityStatus)],
    ["Agri land", displayAnswer(profile.hasAgriculturalLand)],
    ["BPL household", displayAnswer(profile.isBpl)],
    ["LPG connection", displayAnswer(profile.hasExistingLpgConnection)],
    ["Ayushman", displayAnswer(profile.ayushmanBeneficiaryStatus, "Verified", "Not listed")],
  ];

  return (
    <div className="card">
      <h3 className="card-title">Applicant profile</h3>
      <p className="card-sub">Extracted / submitted details used for analysis.</p>
      <div className="profile-grid">
        {items.map(([label, value]) => (
          <div className="profile-item" key={label}>
            <strong>{label}</strong>
            <p>{value ?? "Not provided"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RecommendationCard({ scheme, index }) {
  const [open, setOpen] = useState(false);
  const missing = scheme.missingInformation || scheme.missing_information;
  const missingText = Array.isArray(missing) ? missing.join(", ") : missing;

  return (
    <article className="scheme-card">
      <div className="row-between">
        <span className="badge badge-neutral">
          #{String(index + 1).padStart(2, "0")}
        </span>
        <span className={`badge ${statusBadgeClass(scheme.status)}`}>
          {formatStatus(scheme.status)}
        </span>
      </div>

      <h3>{scheme.schemeName || "Government Scheme"}</h3>

      <p className="scheme-desc">
        {scheme.description ||
          "Please review the official scheme information."}
      </p>

      {scheme.reason && (
        <p className="status-reason">{scheme.reason}</p>
      )}

      {missingText && (
        <div className="result-detail">
          <strong>Additional information required</strong>
          <p>{missingText}</p>
        </div>
      )}

      <button
        className="expand-btn"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{ alignSelf: "flex-start" }}
      >
        {open ? "Hide details" : "View details"}
      </button>

      {open && (
        <>
          <div className="result-detail">
            <strong>Benefits</strong>
            <p>{scheme.benefits || "Refer to the official scheme website."}</p>
          </div>
          <div className="result-detail">
            <strong>Eligibility criteria</strong>
            <p>
              {scheme.eligibility ||
                "Please verify the official eligibility criteria."}
            </p>
          </div>
          {scheme.nextStep && (
            <div className="result-detail">
              <strong>Next step</strong>
              <p>{scheme.nextStep}</p>
            </div>
          )}
          {scheme.notice && (
            <div className="result-detail">
              <p>{scheme.notice}</p>
            </div>
          )}
        </>
      )}

      {scheme.officialWebsite && (
        <a
          className="btn btn-secondary btn-sm"
          href={scheme.officialWebsite}
          target="_blank"
          rel="noopener noreferrer"
          style={{ alignSelf: "flex-start" }}
        >
          Official website <IconExternal />
        </a>
      )}
    </article>
  );
}
