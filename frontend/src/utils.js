export function formatStatus(status) {
  return (status || "NEEDS_MORE_INFORMATION")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function statusBadgeClass(status) {
  const normalized = (status || "").toUpperCase();
  if (normalized === "ELIGIBLE") return "badge-green";
  if (normalized === "NOT_ELIGIBLE") return "badge-red";
  return "badge-amber";
}

export function formatIncome(income) {
  if (income === null || income === undefined || income === "") {
    return "Not provided";
  }
  const numeric = Number(income);
  return Number.isFinite(numeric)
    ? `₹${numeric.toLocaleString("en-IN")}`
    : String(income);
}

export function displayAnswer(value, yesText = "Yes", noText = "No") {
  if (value === true || value === "true") return yesText;
  if (value === false || value === "false") return noText;
  return "Not provided";
}

export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function friendlyError(err) {
  const msg = err?.message || "Something went wrong.";
  if (
    msg === "Failed to fetch" ||
    msg.includes("NetworkError") ||
    msg.includes("ERR_CONNECTION_REFUSED") ||
    msg.includes("ERR_INTERNET_DISCONNECTED") ||
    msg.includes("Load failed")
  ) {
    return "We couldn't reach the server. Check that the backend is running, then try again.";
  }
  return msg;
}

export function timeAgo(iso) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}
