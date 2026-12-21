import React, { useState } from "react";

function Chat() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API = "https://synapse-ai-1bjx.onrender.com";

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!question.trim() || loading) return;

    setLoading(true);
    setAnswer("");
    setError("");

    try {
      const response = await fetch(`${API}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: question,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Something went wrong");
      }

      setAnswer(data.answer || data.response || "No answer received.");
      setQuestion("");

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <h1 className="text-3xl font-bold text-cyan-400">
        Synapse AI Chat
      </h1>

      <p className="mt-3 text-slate-400">
        Ask questions from your uploaded documents.
      </p>

      <form onSubmit={sendMessage} className="mt-8">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything..."
          className="w-full p-4 rounded-lg bg-slate-800 border border-slate-700 text-white"
        />

        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="mt-4 px-6 py-3 rounded-lg bg-cyan-500 text-black font-bold disabled:opacity-50"
        >
          {loading ? "Thinking..." : "Send"}
        </button>
      </form>

      {error && (
        <p className="mt-6 text-red-400">{error}</p>
      )}

      {answer && (
        <div className="mt-8 p-5 rounded-lg bg-slate-800 border border-cyan-500">
          <h2 className="text-cyan-400 font-bold mb-3">
            Synapse AI Answer
          </h2>
          <p className="whitespace-pre-wrap">{answer}</p>
        </div>
      )}
    </div>
  );
}

export default Chat;