"use client";

import { useEffect, useState, useMemo } from "react";

interface PR {
  id: number;
  number: number;
  title: string;
  repo: string;
  url: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  draft: boolean;
  labels: string[];
  base: string;
  head: string;
  additions?: number;
  deletions?: number;
  changedFiles?: number;
}

function timeAgo(date: string) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const REPO_COLORS: Record<string, string> = {
  shinobiapp: "bg-purple-600",
  "shinobi-admin": "bg-purple-500",
  "shinobi-dashboard": "bg-purple-400",
  "self-made-theme": "bg-blue-600",
  "self-made-theme-app": "bg-blue-500",
  "self-made-theme-licence": "bg-blue-400",
  "second-brain": "bg-green-600",
  "email-campaigns": "bg-yellow-600",
  "thumbnail-generator": "bg-orange-600",
};

export default function Home() {
  const [prs, setPrs] = useState<PR[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/prs")
      .then((r) => r.json())
      .then((d) => {
        setPrs(d.prs || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const repos = useMemo(() => {
    const set = new Set(prs.map((p) => p.repo));
    return Array.from(set).sort();
  }, [prs]);

  const filtered = useMemo(() => {
    return prs.filter((p) => {
      if (filter !== "all" && p.repo !== filter) return false;
      if (search && !p.title.toLowerCase().includes(search.toLowerCase()) && !`#${p.number}`.includes(search)) return false;
      return true;
    });
  }, [prs, filter, search]);

  const stats = useMemo(() => {
    const byRepo: Record<string, number> = {};
    prs.forEach((p) => {
      byRepo[p.repo] = (byRepo[p.repo] || 0) + 1;
    });
    return byRepo;
  }, [prs]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">PR Dashboard</h1>
          <p className="text-gray-400 mt-1">{prs.length} open PRs across {repos.length} repos</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition"
        >
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-6">
        {Object.entries(stats)
          .sort((a, b) => b[1] - a[1])
          .map(([repo, count]) => (
            <button
              key={repo}
              onClick={() => setFilter(filter === repo ? "all" : repo)}
              className={`p-3 rounded-lg text-left transition ${
                filter === repo ? "ring-2 ring-purple-500 bg-gray-800" : "bg-gray-900 hover:bg-gray-800"
              }`}
            >
              <div className="text-2xl font-bold">{count}</div>
              <div className="text-xs text-gray-400 truncate">{repo}</div>
            </button>
          ))}
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search PRs..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-4 py-2 bg-gray-900 border border-gray-800 rounded-lg mb-6 focus:outline-none focus:ring-2 focus:ring-purple-500"
      />

      {/* PR List */}
      <div className="space-y-2">
        {filtered.map((pr) => (
          <a
            key={pr.id}
            href={pr.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-4 bg-gray-900 hover:bg-gray-800 rounded-lg transition group"
          >
            <div className="flex items-start gap-3">
              <span className={`mt-1 px-2 py-0.5 text-[10px] font-medium rounded-full ${REPO_COLORS[pr.repo] || "bg-gray-600"} text-white shrink-0`}>
                {pr.repo}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 text-sm">#{pr.number}</span>
                  <span className="font-medium truncate">{pr.title}</span>
                  {pr.draft && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-gray-700 rounded text-gray-400">DRAFT</span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                  <span>{pr.base} ← {pr.head}</span>
                  <span>{timeAgo(pr.createdAt)}</span>
                  {pr.additions !== undefined && (
                    <span>
                      <span className="text-green-500">+{pr.additions}</span>
                      {" / "}
                      <span className="text-red-500">-{pr.deletions}</span>
                      {" "}
                      ({pr.changedFiles} files)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-gray-500 py-12">No PRs found</div>
      )}
    </main>
  );
}
