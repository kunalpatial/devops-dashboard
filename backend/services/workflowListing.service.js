const { octokit } = require("../config/octokit");

/**
 * @param {number} perPage
 * @param {{ owner: string, repo: string }} [repoCtx]
 */
async function listWorkflowRuns(
  perPage,
  repoCtx = {},
) {
  const owner = repoCtx.owner || process.env.GITHUB_OWNER;
  const repo = repoCtx.repo || process.env.GITHUB_REPO;

  const response = await octokit.actions.listWorkflowRunsForRepo({
    owner,
    repo,
    per_page: perPage,
  });

  return response.data.workflow_runs || [];
}

module.exports = { listWorkflowRuns };
