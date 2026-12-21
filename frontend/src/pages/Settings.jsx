
import React, { useState, useEffect } from "react";

function Settings() {
  const [name, setName] = useState("Synapse User");
  const [memory, setMemory] = useState(true);
  const [style, setStyle] = useState("Simple");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const data = JSON.parse(
      localStorage.getItem("synapseSettings") || "{}"
    );

    if (data.name) setName(data.name);
    if (data.memory !== undefined) setMemory(data.memory);
    if (data.style) setStyle(data.style);
  }, []);

  const saveSettings = () => {
    localStorage.setItem(
      "synapseSettings",
      JSON.stringify({ name, memory, style })
    );
    setSaved(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">

      <button
        onClick={() => window.location.href = "/"}
        className="text-cyan-400 mb-6"
      >
        ← Back to Dashboard
      </button>

      <h1 className="text-3xl font-bold mb-8">
        Settings
      </h1>

      <div className="max-w-2xl space-y-6">

        <div className="bg-slate-900 p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-4">
            Profile Settings
          </h2>

          <label className="text-slate-400">
            Username
          </label>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-2 p-3 rounded-lg bg-slate-800 border border-slate-700 text-white"
          />
        </div>

        <div className="bg-slate-900 p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-4">
            AI Configuration
          </h2>

          <p className="text-slate-400 mb-3">
            AI Model: Google Gemini API
          </p>

          <label className="text-slate-400">
            Response Style
          </label>

          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="w-full mt-2 p-3 rounded-lg bg-slate-800 border border-slate-700"
          >
            <option>Simple</option>
            <option>Detailed</option>
            <option>Professional</option>
          </select>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-4">
            Memory Settings
          </h2>

          <div className="flex justify-between items-center">
            <div>
              <p>Enable Memory</p>
              <p className="text-sm text-slate-400">
                Allow knowledge memory feature.
              </p>
            </div>

            <input
              type="checkbox"
              checked={memory}
              onChange={(e) => setMemory(e.target.checked)}
              className="w-5 h-5 accent-cyan-500"
            />
          </div>
        </div>

        <button
          onClick={saveSettings}
          className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-6 py-3 rounded-xl"
        >
          Save Settings
        </button>

        {saved && (
          <p className="text-green-400">
            Settings saved successfully!
          </p>
        )}

      </div>
    </div>
  );
}

export default Settings;
