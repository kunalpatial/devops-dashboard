const REPO_PART_RE = /^[A-Za-z0-9_.-]+$/;

function normalize(text) {
  return typeof text === "string" ? text.trim() : "";
}

function isValidRepoPart(text) {
  return REPO_PART_RE.test(text);
}

/**
 * Resolve GitHub owner/repo from request query with env fallback.
 * Query params (`owner`, `repo`) let the API monitor other repositories.
 */
function resolveGithubRepo(req) {
  const owner = normalize(req?.query?.owner) || normalize(process.env.GITHUB_OWNER);
  const repo = normalize(req?.query?.repo) || normalize(process.env.GITHUB_REPO);

  if (!owner || !repo) {
    return {
      ok: false,
      status: 400,
      error: "Missing GitHub repository context",
      details:
        "Provide query params owner/repo (e.g. ?owner=org&repo=project) or set GITHUB_OWNER/GITHUB_REPO in backend/.env.",
    };
  }

  if (!isValidRepoPart(owner) || !isValidRepoPart(repo)) {
    return {
      ok: false,
      status: 400,
      error: "Invalid owner/repo format",
      details:
        "owner and repo may only contain letters, numbers, '.', '-', and '_'.",
    };
  }

  return {
    ok: true,
    owner,
    repo,
  };
}

module.exports = {
  resolveGithubRepo,
};

