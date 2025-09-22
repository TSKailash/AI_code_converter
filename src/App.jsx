import { useState, useEffect } from "react";
import {
  Code,
  Play,
  RotateCcw,
  CheckCircle,
  Clipboard,
  Loader2,
} from "lucide-react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { dracula } from "@uiw/codemirror-theme-dracula";

function App() {
  const [aiReady, setAiReady] = useState(false);
  const [inputCode, setInputCode] = useState(
    `function helloWorld() {\n  console.log("Hello, world!");\n}`
  );
  const [outputCode, setOutputCode] = useState("");
  const [targetLang, setTargetLang] = useState("python");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const checkReady = setInterval(() => {
      if (window.puter?.ai?.chat) {
        setAiReady(true);
      }
    }, 300);
    return () => clearInterval(checkReady);
  }, []);

  const handleConvert = async () => {
    if (!inputCode.trim()) {
      setFeedback("Please write something!!");
      return;
    }
    if (!aiReady) {
      setFeedback("AI is not ready yet. Please wait!!");
      return;
    }
    setLoading(true);
    setFeedback("");
    setOutputCode("");

    try {
      const res = await window.puter.ai.chat(
        `Convert the following code to ${targetLang} code. Only provide the code, do not write any explanations.
        ${inputCode}`
      );
      const reply =
        typeof res === "string"
          ? res
          : res?.message?.content ||
          res?.message?.map((m) => m.content).join("\n") ||
          "";

      const cleaned = reply.replace(/```[a-zA-Z]*\n?/g, "").replace(/```/g, "").trim();

      if (!cleaned) {
        setFeedback("AI could not convert the code. Please try again!!");
        setLoading(false);
        return;
      }

      setOutputCode(cleaned);
      setFeedback("Code converted successfully!!");

    } catch (error) {
      console.log("Conversion error: ", error);
      setFeedback("Something went wrong. Please try again!!");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setInputCode(
      `function helloWorld() {\n  console.log("Hello, world!");\n}`
    );
    setOutputCode("");
    setFeedback("");
  };

  const handleCopy = async () => {
    if (outputCode) {
      await navigator.clipboard.writeText(outputCode);
      setFeedback("Output code copied to clipboard");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-950 to-purple-950 flex flex-col items-center p-6 gap-10">
      <h1 className="text-5xl sm:text-7xl font-extrabold bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent text-center drop-shadow-lg">
        AI Code Converter
      </h1>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Editor */}
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-2 text-lg font-semibold text-cyan-300">
            <Code className="w-5 h-5" /> Input Code (JavaScript)
          </label>
          <CodeMirror
            value={inputCode}
            height="300px"
            extensions={[javascript()]}
            theme={dracula}
            onChange={(value) => setInputCode(value)}
          />
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-2 text-lg font-semibold text-pink-300">
            <CheckCircle className="w-5 h-5" /> Converted Code ({targetLang})
          </label>
          <CodeMirror
            value={outputCode}
            height="300px"
            editable={false}
            theme={dracula}
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={handleConvert}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white font-semibold shadow-lg disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Play className="w-5 h-5" />
          )}
          Convert
        </button>

        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-6 py-2 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-semibold shadow-lg"
        >
          <RotateCcw className="w-5 h-5" /> Reset
        </button>

        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-6 py-2 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-semibold shadow-lg"
        >
          <Clipboard className="w-5 h-5" /> Copy Output
        </button>

        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          className="px-4 py-2 rounded-xl bg-slate-800 text-white font-medium shadow-md"
        >
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="c++">C++</option>
          <option value="go">Go</option>
          <option value="ruby">Ruby</option>
        </select>
      </div>

      {feedback && (
        <p className="text-center text-lg font-medium text-yellow-300 drop-shadow-md">
          {feedback}
        </p>
      )}
    </div>
  );
}

export default App;
