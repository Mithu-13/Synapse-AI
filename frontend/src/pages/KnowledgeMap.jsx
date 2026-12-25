
import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Brain, LayoutDashboard, MessageSquare, FileText,
  Network, Settings, RefreshCw, X, Sparkles,
  ChevronRight
} from "lucide-react";

const API = "https://synapse-ai-backend-infg.onrender.com";

function KnowledgeMap() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTopic, setSelectedTopic] = useState("");
  const [topicDetails, setTopicDetails] = useState("");
  const [topicSubtopics, setTopicSubtopics] = useState([]);
  const [topicLoading, setTopicLoading] = useState(false);
  const [topicError, setTopicError] = useState("");
  const [selectedDocument, setSelectedDocument] = useState("");

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/documents`);

      if (!response.ok) {
        throw new Error("Could not load documents");
      }

      const data = await response.json();
      setDocuments(data.documents || []);

    } catch (err) {
      setError("Backend connection failed. Please check backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleTopicClick = async (topic, documentId) => {
    setSelectedTopic(topic);
    setSelectedDocument(documentId);
    setTopicDetails("");
    setTopicSubtopics([]);
    setTopicError("");
    setTopicLoading(true);

    try {
      const response = await fetch(`${API}/topic-details`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: topic,
          document_id: documentId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Explanation generate aagala");
      }

      setTopicDetails(data.explanation || "No explanation received.");
      setTopicSubtopics(
        Array.isArray(data.subtopics) ? data.subtopics : []
      );

    } catch (err) {
      setTopicError(err.message);
    } finally {
      setTopicLoading(false);
    }
  };

  const closeExplanation = () => {
    setSelectedTopic("");
    setTopicDetails("");
    setTopicSubtopics([]);
    setTopicError("");
    setSelectedDocument("");
  };

  const totalTopics = documents.reduce(
    (total, doc) => total + (doc.topics?.length || 0), 0
  );

  const colors = [
    "border-cyan-400 text-cyan-300",
    "border-purple-400 text-purple-300",
    "border-blue-400 text-blue-300",
    "border-pink-400 text-pink-300",
    "border-emerald-400 text-emerald-300"
  ];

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

        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <p className="text-slate-400 text-sm">Explore your knowledge</p>
            <h2 className="text-3xl font-bold mt-2">Knowledge Graph</h2>
            <p className="text-slate-400 mt-2">
              Click topics and subtopics to explore using AI.
            </p>
          </div>

          <button
            onClick={fetchDocuments}
            className="flex items-center gap-2 bg-cyan-500 text-slate-950 px-4 py-3 rounded-xl font-semibold"
          >
            <RefreshCw size={18} />
            Refresh Graph
          </button>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <FileText className="text-cyan-400 mb-3" size={26} />
            <p className="text-slate-400">Documents</p>
            <h3 className="text-3xl font-bold mt-2">{documents.length}</h3>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <Network className="text-purple-400 mb-3" size={26} />
            <p className="text-slate-400">Topics</p>
            <h3 className="text-3xl font-bold mt-2">{totalTopics}</h3>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <Brain className="text-emerald-400 mb-3" size={26} />
            <p className="text-slate-400">Connections</p>
            <h3 className="text-3xl font-bold mt-2">{totalTopics}</h3>
          </div>

        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">

          <h3 className="text-xl font-bold mb-2">
            Your Knowledge Network
          </h3>

          <p className="text-sm text-slate-400 mb-8">
            Select any topic to explore its explanation and subtopics.
          </p>

          {loading ? (
            <p className="text-cyan-400 py-10 text-center">
              Loading knowledge graph...
            </p>
          ) : error ? (
            <p className="text-red-400 py-10 text-center">{error}</p>
          ) : documents.length === 0 ? (
            <p className="text-slate-400 text-center py-10">
              No documents found. Upload a PDF first.
            </p>
          ) : totalTopics === 0 ? (
            <p className="text-slate-400 text-center py-10">
              No topics extracted yet.
            </p>
          ) : (
            <div className="space-y-10">

              {documents.map((doc, docIndex) => (
                <div key={doc.id}>

                  <div className="flex justify-center">
                    <div className="max-w-full bg-cyan-950 border-2 border-cyan-400 rounded-2xl px-6 py-4 text-center">
                      <FileText
                        className="mx-auto text-cyan-400 mb-2"
                        size={30}
                      />
                      <h4 className="font-bold break-all">{doc.name}</h4>
                      <p className="text-xs text-slate-400 mt-2">
                        {doc.pages} Pages · {doc.topics?.length || 0} Topics
                      </p>
                    </div>
                  </div>

                  {doc.topics?.length > 0 && (
                    <>
                      <div className="w-0.5 h-8 bg-cyan-500/60 mx-auto" />

                      <div className="flex flex-wrap justify-center gap-4">

                        {doc.topics.map((topic, topicIndex) => (
                          <button
                            key={`${doc.id}-${topicIndex}`}
                            onClick={() => handleTopicClick(topic, doc.id)}
                            className={`relative bg-slate-800 border rounded-xl px-4 py-3 text-center max-w-xs hover:bg-slate-700 hover:scale-105 transition ${
                              colors[(docIndex + topicIndex) % colors.length]
                            }`}
                          >
                            <div className="absolute left-1/2 -top-4 h-4 w-px bg-cyan-500/60" />
                            <Network size={18} className="mx-auto mb-2" />

                            <p className="text-sm font-medium break-words">
                              {topic}
                            </p>

                            <p className="text-xs text-slate-400 mt-2">
                              Click to explore
                            </p>
                          </button>
                        ))}

                      </div>
                    </>
                  )}

                </div>
              ))}

            </div>
          )}
        </section>

        {selectedTopic && (
          <section className="mt-8 bg-slate-900 border border-cyan-500/50 rounded-2xl p-6 md:p-8">

            <div className="flex justify-between items-start gap-4">

              <div>
                <div className="flex items-center gap-2 text-cyan-400 mb-2">
                  <Sparkles size={20} />
                  <span className="font-semibold">
                    Synapse AI Explanation
                  </span>
                </div>

                <h3 className="text-2xl font-bold">
                  {selectedTopic}
                </h3>
              </div>

              <button
                onClick={closeExplanation}
                className="text-slate-400 hover:text-white"
                aria-label="Close explanation"
              >
                <X size={22} />
              </button>

            </div>

            {topicLoading ? (
              <p className="text-cyan-400 mt-6">
                AI is generating your explanation... Please wait.
              </p>
            ) : topicError ? (
              <p className="text-red-400 mt-6 whitespace-pre-wrap">
                {topicError}
              </p>
            ) : (
              <>
                <div className="mt-6 text-slate-200 whitespace-pre-wrap leading-7">
                  {topicDetails}
                </div>

                {topicSubtopics.length > 0 && (
                  <div className="mt-8 border-t border-slate-700 pt-6">

                    <h4 className="text-xl font-bold text-purple-300 mb-4">
                      Related Subtopics
                    </h4>

                    <p className="text-sm text-slate-400 mb-4">
                      Click any subtopic to generate its own AI explanation.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                      {topicSubtopics.map((subtopic, index) => (
                        <button
                          key={`${subtopic}-${index}`}
                          onClick={() =>
                            handleTopicClick(subtopic, selectedDocument)
                          }
                          className="flex items-center justify-between gap-3 text-left bg-slate-800 border border-purple-500/40 hover:border-purple-400 hover:bg-slate-700 rounded-xl p-4 transition"
                        >
                          <span className="text-purple-200">
                            {subtopic}
                          </span>

                          <ChevronRight
                            size={20}
                            className="text-purple-400 shrink-0"
                          />
                        </button>
                      ))}

                    </div>
                  </div>
                )}

                {topicSubtopics.length === 0 && (
                  <p className="mt-6 text-sm text-slate-400">
                    No related subtopics were found for this topic.
                  </p>
                )}
              </>
            )}

          </section>
        )}

      </main>
    </div>
  );
}

export default KnowledgeMap;