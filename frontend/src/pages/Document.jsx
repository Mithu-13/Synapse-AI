
import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  Brain, LayoutDashboard, MessageSquare, FileText,
  Network, Settings, Upload, File, Trash2, BookOpen
} from "lucide-react";
const API = "https://synapse-ai-1bjx.onrender.com";

function Document() {

function Document() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchDocuments = async () => {
    try {
      const response = await fetch(`${API}/documents`);
      if (!response.ok) throw new Error("Failed to load documents");

      const data = await response.json();
      setFiles(data.documents || []);
    } catch (error) {
      console.error(error);
      setMessage("Could not load documents.");
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (e) => {
    const selectedFiles = Array.from(e.target.files);
    e.target.value = "";

    if (!selectedFiles.length) return;

    for (const file of selectedFiles) {
      if (file.type !== "application/pdf") {
        setMessage("Please select PDF files only.");
        return;
      }
    }

    setLoading(true);
    setMessage("");

    try {
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(`${API}/upload`, {
          method: "POST",
          body: formData
        });

        if (!response.ok) {
          throw new Error("PDF upload failed");
        }
      }

      await fetchDocuments();
      setMessage("PDF uploaded and topics extracted successfully!");
    } catch (error) {
      console.error(error);
      setMessage("Upload failed. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const removeFile = async (id) => {
    try {
      const response = await fetch(`${API}/documents/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Delete failed");

      await fetchDocuments();
      setMessage("Document deleted successfully.");
    } catch (error) {
      console.error(error);
      setMessage("Could not delete document.");
    }
  };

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

        <div className="mt-12 text-slate-400 flex items-center gap-3 p-3">
          <Settings size={20} />
          Settings
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-10">
        <header className="mb-10">
          <p className="text-slate-400 text-sm">Manage your knowledge</p>
          <h2 className="text-3xl font-bold mt-2">My Documents</h2>
          <p className="text-slate-400 mt-2">
            Upload and organize your documents in one place.
          </p>
        </header>

        <section className="bg-gradient-to-r from-cyan-950 to-slate-900 border border-cyan-900 rounded-2xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Upload className="text-cyan-400" size={28} />
            <h3 className="text-2xl font-bold">Upload Documents</h3>
          </div>

          <p className="text-slate-300 mb-6">
            Add your PDF files to build your knowledge network.
          </p>

          <label className="block border-2 border-dashed border-slate-600 hover:border-cyan-400 rounded-xl p-10 text-center cursor-pointer">
            <Upload className="mx-auto text-cyan-400 mb-4" size={40} />
            <p className="font-semibold mb-2">
              {loading ? "Uploading PDF..." : "Click here to select PDF documents"}
            </p>
            <p className="text-sm text-slate-400">
              Supported format: PDF
            </p>

            <input
              type="file"
              accept=".pdf,application/pdf"
              multiple
              onChange={handleUpload}
              disabled={loading}
              className="hidden"
            />
          </label>

          {message && (
            <p className="mt-4 text-cyan-400">{message}</p>
          )}
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">Uploaded Documents</h3>
            <span className="bg-cyan-500/10 text-cyan-400 px-4 py-2 rounded-lg text-sm">
              {files.length} Files
            </span>
          </div>

          {files.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto text-slate-600 mb-4" size={50} />
              <p className="text-slate-400">No documents uploaded yet.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="bg-slate-800 p-5 rounded-xl"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <File className="text-cyan-400 shrink-0" size={25} />
                      <div className="min-w-0">
                        <p className="font-medium truncate">{file.name}</p>
                        <p className="text-xs text-slate-400">
                          {((file.size || 0) / 1024).toFixed(1)} KB
                          {" | "}
                          {file.pages} Pages
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => removeFile(file.id)}
                      className="text-red-400 hover:text-red-300 p-2"
                      title="Delete document"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>

                  <div className="mt-5 border-t border-slate-700 pt-4">
                    <div className="flex items-center gap-2 mb-3">
                      <BookOpen className="text-cyan-400" size={20} />
                      <h4 className="font-semibold">Extracted Topics</h4>
                      <span className="text-xs text-cyan-400">
                        {file.topics?.length || 0}
                      </span>
                    </div>

                    {file.topics?.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {file.topics.map((topic, index) => (
                          <span
                            key={index}
                            className="bg-cyan-500/10 border border-cyan-800 text-cyan-300 px-3 py-2 rounded-lg text-sm"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No topics extracted for this document.
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Document;
