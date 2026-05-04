/** Backend origin. Browser uses host machine ports when using Docker (e.g. localhost:5000). */
export const API_BASE =
  import.meta.env.VITE_API_URL?.trim() || "http://localhost:5000";

export const TOKEN_KEY = "devops_dashboard_token";
export const REPO_KEY = "pulse_dev_selected_repo";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getStoredRepo() {
  try {
    const raw = localStorage.getItem(REPO_KEY);
    if (!raw) return { owner: "", repo: "" };
    const parsed = JSON.parse(raw);
    return {
      owner: typeof parsed?.owner === "string" ? parsed.owner.trim() : "",
      repo: typeof parsed?.repo === "string" ? parsed.repo.trim() : "",
    };
  } catch {
    return { owner: "", repo: "" };
  }
}

export function setStoredRepo({ owner, repo }) {
  const next = {
    owner: typeof owner === "string" ? owner.trim() : "",
    repo: typeof repo === "string" ? repo.trim() : "",
  };
  localStorage.setItem(REPO_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("pulse-dev-repo-changed"));
}

export function buildApiUrl(path) {
  const url = new URL(path, API_BASE);
  const { owner, repo } = getStoredRepo();
  if (owner && repo) {
    url.searchParams.set("owner", owner);
    url.searchParams.set("repo", repo);
  }
  return url.toString();
}

export function apiFetch(path, init) {
  return fetch(buildApiUrl(path), init);
}
