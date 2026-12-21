
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Brain, LayoutDashboard, MessageSquare, FileText,
  Network, Settings, Upload, ArrowRight, BookOpen
} from "lucide-react";

const API = "http://127.0.0.1:8000";

function Home() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/documents`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load");
        return res.json();
      })
      .then((data) => setFiles(data.documents || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const totalTopics = files.reduce(
    (total, file) => total + (file.topics?.length || 0), 0
  );

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Chat", path: "/chat", icon: MessageSquare },
    { name: "Documents", path: "/documents", icon: FileText },
    { name: "Knowledge Graph", path: "/knowledge-graph", icon: Network }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 p-5 hidden md:block">
        <div className="flex items-center gap-3 mb-10">
          <Brain className="text-cyan-400" size={32} />
          <h1 className="text-2xl font-bold">Synapse AI</h1>
        </div>

        <p className="text-xs text-slate-500 mb-4">MENU</p>

        <nav className="space-y-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 p-3 rounded-xl ${
                    isActive
                      ? "bg-cyan-500/10 text-cyan-400"
                      : "text-slate-400 hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        
<NavLink
  to="/settings"
  className={({ isActive }) =>
    `mt-12 flex items-center gap-3 p-3 rounded-xl ${
      isActive
        ? "bg-cyan-500/10 text-cyan-400"
        : "text-slate-400 hover:bg-slate-800"
    }`
  }
>
  <Settings size={20} />
  Settings
</NavLink>

      </aside>

      <main className="flex-1 p-6 md:p-10">
        <header className="mb-10">
          <p className="text-slate-400 text-sm">Welcome to Synapse AI</p>
          <h2 className="text-3xl font-bold mt-2">Dashboard</h2>
          <p className="text-slate-400 mt-2">
            Your personal AI-powered knowledge workspace.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <FileText className="text-cyan-400 mb-4" size={30} />
            <p className="text-slate-400">Total Documents</p>
            <h3 className="text-4xl font-bold mt-2">
              {loading ? "..." : files.length}
            </h3>
            <button
              onClick={() => navigate("/documents")}
              className="mt-5 text-cyan-400 flex items-center gap-2"
            >
              View Documents <ArrowRight size={18} />
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <BookOpen className="text-cyan-400 mb-4" size={30} />
            <p className="text-slate-400">Extracted Topics</p>
            <h3 className="text-4xl font-bold mt-2">
              {loading ? "..." : totalTopics}
            </h3>
            <button
              onClick={() => navigate("/documents")}
              className="mt-5 text-cyan-400 flex items-center gap-2"
            >
              Explore Topics <ArrowRight size={18} />
            </button>
          </div>
        </section>

        <section className="bg-gradient-to-r from-cyan-950 to-slate-900 border border-cyan-900 rounded-2xl p-8 mb-8">
          <h3 className="text-2xl font-bold mb-3">
            Start Learning with Synapse AI
          </h3>
          <p className="text-slate-300 mb-6">
            Ask questions from your uploaded PDF documents and get AI-powered answers.
          </p>
          <button
            onClick={() => navigate("/chat")}
            className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-6 py-3 rounded-xl"
          >
            Open AI Chat <ArrowRight className="inline ml-2" size={18} />
          </button>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            onClick={() => navigate("/documents")}
            className="text-left bg-slate-900 border border-slate-800 hover:border-cyan-500 rounded-2xl p-6"
          >
            <Upload className="text-cyan-400 mb-4" size={30} />
            <h3 className="text-xl font-bold">Upload Documents</h3>
            <p className="text-slate-400 mt-2">
              Add PDF files and extract important topics.
            </p>
          </button>

          <button
            onClick={() => navigate("/knowledge-graph")}
            className="text-left bg-slate-900 border border-slate-800 hover:border-cyan-500 rounded-2xl p-6"
          >
            <Network className="text-cyan-400 mb-4" size={30} />
            <h3 className="text-xl font-bold">Knowledge Graph</h3>
            <p className="text-slate-400 mt-2">
              Explore your document knowledge network.
            </p>
          </button>
        </section>

        <section className="mt-8 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-xl font-bold mb-4">Recent Documents</h3>
          {loading ? (
            <p className="text-slate-400">Loading documents...</p>
          ) : files.length === 0 ? (
            <p className="text-slate-400">No documents uploaded yet.</p>
          ) : (
            <div className="space-y-3">
              {files.slice(-5).reverse().map((file) => (
                <div key={file.id} className="p-4 bg-slate-800 rounded-xl">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-slate-400 mt-1">
                    {file.pages} Pages · {file.topics?.length || 0} Topics
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Home;