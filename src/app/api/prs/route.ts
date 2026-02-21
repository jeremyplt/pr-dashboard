import { NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";

const REPOS = [
  "shinobiapp",
  "shinobi-admin",
  "shinobi-dashboard",
  "self-made-theme",
  "self-made-theme-app",
  "self-made-theme-licence",
  "second-brain",
  "email-campaigns",
  "thumbnail-generator",
];

const OWNER = "jeremyplt";

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "GITHUB_TOKEN not set" }, { status: 500 });
  }

  const octokit = new Octokit({ auth: token });

  const results = await Promise.allSettled(
    REPOS.map(async (repo) => {
      const { data } = await octokit.pulls.list({
        owner: OWNER,
        repo,
        state: "open",
        per_page: 100,
        sort: "created",
        direction: "desc",
      });

      return data.map((pr) => ({
        id: pr.id,
        number: pr.number,
        title: pr.title,
        repo,
        url: pr.html_url,
        author: pr.user?.login || "unknown",
        createdAt: pr.created_at,
        updatedAt: pr.updated_at,
        draft: pr.draft,
        labels: pr.labels.map((l) => (typeof l === "string" ? l : l.name || "")),
        base: pr.base.ref,
        head: pr.head.ref,
        additions: pr.additions,
        deletions: pr.deletions,
        changedFiles: pr.changed_files,
      }));
    })
  );

  const prs = results
    .filter((r): r is PromiseFulfilledResult<any[]> => r.status === "fulfilled")
    .flatMap((r) => r.value)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const errors = results
    .filter((r): r is PromiseRejectedResult => r.status === "rejected")
    .map((r) => r.reason?.message || "Unknown error");

  return NextResponse.json({ prs, errors, total: prs.length });
}
