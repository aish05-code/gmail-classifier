"use client";
import { useSession, signIn, signOut } from "next-auth/react";
import { useState, useEffect } from "react";

export default function Home() {
  const { data: session } = useSession();
  const [emails, setEmails] = useState<any[]>([]);
  const [classifications, setClassifications] = useState<any[]>([]);
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [maxEmails, setMaxEmails] = useState(15);
  const [view, setView] = useState<"main" | "classifications">("main");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [selectedEmail, setSelectedEmail] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("openai_api_key");
    if (saved) setKey(saved);
  }, []);

  const saveKey = () => {
    localStorage.setItem("openai_key", key);
    alert("OpenAI key saved!");
  };

  const fetchEmails = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/gmail?max=${maxEmails}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch emails");
      setEmails(data.emails);
    } catch (err: any) {
      setError(err.message || "An error occurred while fetching emails");
    } finally {
      setLoading(false);
    }
  };

  const classify = async () => {
    if (!emails.length) return setError("Please fetch emails first before classifying.");
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-openai-key": key },
        body: JSON.stringify({ emails }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to classify emails");
      setClassifications(data.result);
      setView("classifications");
    } catch (err: any) {
      setError(err.message || "An error occurred while classifying emails");
    } finally {
      setLoading(false);
    }
  };

  if (!session)
    return (
      <div className="min-h-screen bg-white p-6 text-center flex items-center justify-center">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-purple-800 mb-6">Welcome to Gmail Classifier</h1>
          <button
            onClick={() => signIn("google")}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );

  return (
    <main className="min-h-screen bg-white flex">
      <div className="flex-1 max-w-4xl p-6 space-y-6">
      <div className="flex justify-between items-center border-b border-purple-200 pb-4">
        <h1 className="text-3xl font-bold text-purple-900">Gmail Classifier</h1>
        <div className="flex items-center gap-4">
          {session.user && (
            <div className="flex items-center gap-2">
              {session.user.image && (
                <img
                  src={session.user.image}
                  alt="Profile"
                  className="w-8 h-8 rounded-full"
                />
              )}
              <div className="text-sm">
                <p className="font-medium text-purple-900">{session.user.name}</p>
                <p className="text-purple-600">{session.user.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={() => signOut()}
            className="text-purple-600 hover:text-purple-800 font-medium transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>

      <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
        <label className="block text-sm font-medium text-purple-800 mb-2">OpenAI API Key</label>
        <input
          type="text"
          placeholder="Your OpenAI key (sk-...)"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          className="border border-purple-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
        <button
          onClick={saveKey}
          className="mt-3 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Save Key
        </button>
      </div>

      <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
        <label className="block text-sm font-medium text-purple-800 mb-2">Number of emails to fetch:</label>
        <select
          value={maxEmails}
          onChange={(e) => setMaxEmails(parseInt(e.target.value, 10))}
          className="border border-purple-300 rounded-lg p-3 bg-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={15}>15</option>
          <option value={20}>20</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {view === "main" && (
        <div className="flex gap-4">
          <button
            onClick={fetchEmails}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Fetching..." : "Fetch Emails"}
          </button>
          <button
            onClick={classify}
            disabled={loading}
            className="bg-purple-700 hover:bg-purple-800 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Classifying..." : "Classify"}
          </button>
        </div>
      )}

      {view === "classifications" && (
        <div className="flex gap-4">
          <button
            onClick={() => setView("main")}
            className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Back
          </button>
        </div>
      )}

      {view === "main" && (
        <section>
          <h2 className="text-xl font-semibold text-purple-900 mb-4">Fetched Emails</h2>
          <div className="space-y-3">
            {emails.map((e) => (
              <div
                key={e.id}
                className="bg-white border border-purple-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => {
                  setSelectedEmail(e);
                  setSidebarOpen(true);
                }}
              >
                <div className="text-sm text-purple-600 font-medium">{e.from}</div>
                <div className="font-semibold text-purple-900 mt-1">{e.subject}</div>
                <div className="text-sm text-gray-600 mt-2">{e.snippet}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {view === "classifications" && (
        <section>
          <h2 className="text-xl font-semibold text-purple-900 mb-4">Email Classifications</h2>
          <div className="space-y-4">
            {classifications.map((c, index) => {
              const email = emails.find(e => e.id === c.id) || {};
              const isExpanded = expanded.has(c.id);
              return (
                <div key={c.id || index} className="bg-white border border-purple-200 rounded-lg p-4 shadow-sm">
                  <div
                    className="cursor-pointer flex items-center justify-between font-semibold text-purple-800 hover:text-purple-900 transition-colors"
                    onClick={() => setExpanded(prev => {
                      const newSet = new Set(prev);
                      isExpanded ? newSet.delete(c.id) : newSet.add(c.id);
                      return newSet;
                    })}
                  >
                    <span className="text-lg">{c.category}</span>
                    <span className="text-purple-600">{isExpanded ? "▼" : "▶"}</span>
                  </div>
                  {isExpanded && (
                    <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-100">
                      <div className="text-sm text-purple-700 font-medium">From: {email.from}</div>
                      <div className="font-semibold text-purple-900 mt-1">Subject: {email.subject}</div>
                      <div className="text-sm text-gray-700 mt-2">Snippet: {email.snippet}</div>
                    </div>
                  )}
                  <div className="text-sm text-purple-700 mt-2">{c.reason}</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      </div>
      {sidebarOpen && selectedEmail && (
        <aside className="w-96 bg-purple-50 border-l border-purple-200 p-6 overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-purple-900">Email Details</h3>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-purple-600 hover:text-purple-800 font-medium"
            >
              ✕
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-purple-800">From</label>
              <p className="text-sm text-gray-700">{selectedEmail.from}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-purple-800">Subject</label>
              <p className="font-semibold text-purple-900">{selectedEmail.subject}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-purple-800">Date</label>
              <p className="text-sm text-gray-700">{new Date(selectedEmail.date).toLocaleString()}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-purple-800">Body</label>
              <div className="text-sm text-gray-700 whitespace-pre-wrap max-h-96 overflow-y-auto border border-purple-200 p-3 rounded bg-white">{selectedEmail.body || selectedEmail.snippet}</div>
            </div>
          </div>
        </aside>
      )}
    </main>
  );
}
