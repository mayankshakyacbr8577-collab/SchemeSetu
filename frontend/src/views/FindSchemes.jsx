import { useRef, useState } from "react";
import { api } from "../api";
import {
  displayAnswer,
  formatIncome,
  formatStatus,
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

export default function FindSchemes() {
  const [tab, setTab] = useState("manual");
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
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
  };

  const switchTab = (next) => {
    setTab(next);
    reset();
  };

  const onFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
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

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    reset();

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
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to backend on port 8080. Start the Spring Boot server first."
          : err.message
      );
    } finally {
      setLoading(false);
    }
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
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to backend on port 8080. Start the Spring Boot server first."
          : err.message
      );
    } finally {
      setLoading(false);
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
          <form onSubmit={handleManualSubmit}>
            <div className="form-grid">
              <div className="form-field">
                <label>Full name <span className="req">*</span></label>
                <input
                  name="fullName"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={onFormChange}
                  required
                />
              </div>
              <div className="form-field">
                <label>Age <span className="req">*</span></label>
                <input
                  type="number"
                  name="age"
                  min="1"
                  max="120"
                  placeholder="e.g. 30"
                  value={form.age}
                  onChange={onFormChange}
                  required
                />
              </div>
              <div className="form-field">
                <label>Gender <span className="req">*</span></label>
                <select name="gender" value={form.gender} onChange={onFormChange} required>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-field">
                <label>State <span className="req">*</span></label>
                <select name="state" value={form.state} onChange={onFormChange} required>
                  <option value="">Select state</option>
                  {STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>District <span className="req">*</span></label>
                <input
                  name="district"
                  placeholder="e.g. Lucknow"
                  value={form.district}
                  onChange={onFormChange}
                  required
                />
              </div>
              <div className="form-field">
                <label>Occupation <span className="req">*</span></label>
                <select name="occupation" value={form.occupation} onChange={onFormChange} required>
                  <option value="">Select occupation</option>
                  {OCCUPATIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Annual family income (₹) <span className="req">*</span></label>
                <input
                  type="number"
                  name="annualFamilyIncome"
                  min="0"
                  placeholder="e.g. 150000"
                  value={form.annualFamilyIncome}
                  onChange={onFormChange}
                  required
                />
              </div>
              <div className="form-field">
                <label>Category <span className="req">*</span></label>
                <select name="category" value={form.category} onChange={onFormChange} required>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Area type <span className="req">*</span></label>
                <select name="area" value={form.area} onChange={onFormChange} required>
                  <option value="">Select area</option>
                  <option value="Rural">Rural</option>
                  <option value="Urban">Urban</option>
                </select>
              </div>
              <div className="form-field">
                <label>Are you a farmer? <span className="req">*</span></label>
                <select name="isFarmer" value={form.isFarmer} onChange={onFormChange} required>
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </div>
              <div className="form-field">
                <label>Person with disability? <span className="req">*</span></label>
                <select name="disabilityStatus" value={form.disabilityStatus} onChange={onFormChange} required>
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </div>

              <div className="form-section-title">Additional details</div>

              <div className="form-field">
                <label>Do you / family own agricultural land?</label>
                <select name="hasAgriculturalLand" value={form.hasAgriculturalLand} onChange={onFormChange}>
                  <option value="unknown">Not sure / Not provided</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
              <div className="form-field">
                <label>Eligible poor / BPL household?</label>
                <select name="isBpl" value={form.isBpl} onChange={onFormChange}>
                  <option value="unknown">Not sure / Not provided</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
              <div className="form-field">
                <label>Existing LPG connection?</label>
                <select name="hasExistingLpgConnection" value={form.hasExistingLpgConnection} onChange={onFormChange}>
                  <option value="unknown">Not sure / Not provided</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
              <div className="form-field">
                <label>Ayushman Bharat PM-JAY beneficiary?</label>
                <select name="ayushmanBeneficiaryStatus" value={form.ayushmanBeneficiaryStatus} onChange={onFormChange}>
                  <option value="unknown">Not checked / Not sure</option>
                  <option value="true">Yes, verified</option>
                  <option value="false">No / Not listed</option>
                </select>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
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
              style={dragOver ? { borderColor: "var(--accent)", background: "var(--accent-soft)" } : undefined}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => onFilePicked(e.target.files?.[0])}
              />
              <div style={{ fontSize: 22, marginBottom: 6 }}>⬆</div>
              <div style={{ fontWeight: 600, color: "var(--text)" }}>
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
                className="btn btn-primary"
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

        {error && <div className="alert alert-error">{error}</div>}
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
                <div className="icon">🔍</div>
                <h3>No recommendations</h3>
                <p>
                  No schemes matched this profile. Try adjusting the
                  details or uploading a more complete document.
                </p>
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
            These recommendations are preliminary and do not guarantee
            eligibility or approval. Confirm the latest rules with the
            relevant government department before applying.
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
        <div className="result-detail">
          <strong>Why this recommendation</strong>
          <p>{scheme.reason}</p>
        </div>
      )}

      <button
        className="expand-btn"
        onClick={() => setOpen((v) => !v)}
        style={{ alignSelf: "flex-start" }}
      >
        {open ? "Hide details ▴" : "View details ▾"}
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
          {missingText && (
            <div className="result-detail">
              <strong>Additional information required</strong>
              <p>{missingText}</p>
            </div>
          )}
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
          Official website ↗
        </a>
      )}
    </article>
  );
}
