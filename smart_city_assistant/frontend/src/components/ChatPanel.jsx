import React, { useEffect, useState, useRef } from "react";
import axios from "../api/axios";
import CreateIssueModal from "./CreateIssueModal";

export default function ChatPanel() {
  const [messages, setMessages] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  // 🔹 Issue detection keywords
  const issueKeywords = [
    "pothole",
    "potholes",
    "street light",
    "streetlight",
    "garbage",
    "trash",
    "waste",
    "water",
    "water supply",
    "sewage",
    "drainage",
    "electricity",
    "road damage",
  ];

  // 🔹 Fetch user's complaints from backend
  useEffect(() => {
    fetchComplaints();
  }, []);

  async function fetchComplaints() {
    try {
      const res = await axios.get("/complaints");
      setComplaints(res.data);
    } catch (e) {
      console.error("Error fetching complaints:", e);
    }
  }

  // 🔹 Add message to chat
  function addMsg(msg) {
    setMessages((prev) => [...prev, { ...msg, id: Date.now() + Math.random() }]);
  }

  // 🔹 Speak bot message aloud
  function speakText(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }

  // 🔹 Check if user text contains issue keyword
  function containsIssueKeyword(text = "") {
    const lower = text.toLowerCase();
    return issueKeywords.some((kw) => lower.includes(kw));
  }

  // 🔹 Handle send
  function handleSend() {
    const el = document.getElementById("chatInput");
    const txt = el.value.trim();
    if (!txt) return;

    // Add user message
    addMsg({ from: "user", text: txt });
    el.value = "";

    // Detect if message contains an issue keyword
    if (containsIssueKeyword(txt)) {
      const responseText = `I detected that you're reporting an issue related to "${txt}". Opening the report form...`;
      addMsg({ from: "bot", text: responseText });
      speakText(responseText);

      setTimeout(() => setShowModal(true), 800);
    } else {
      const responseText = `AI: Based on your message "${txt}", I can help you with city-related issues. Try mentioning "pothole" or "garbage" to file a report.`;
      addMsg({ from: "bot", text: responseText });
      speakText(responseText);
    }
  }

  // Voice Recognition Setup
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN";

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      document.getElementById("chatInput").value = transcript;
      handleSend();
    };

    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
  }, []);

  function toggleListening() {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      recognitionRef.current.start();
      setListening(true);
    }
  }

  //  UI
  return (
    <div className="flex flex-col h-screen w-full px-6 py-4 bg-gray-50">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">City Services Voice Assistant</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Report Issue
        </button>
      </div>

      {/* Chat Section */}
      <div className="flex flex-col w-full h-[calc(100vh-120px)] bg-white rounded-lg p-4 shadow">
        <div className="flex-1 overflow-y-auto border rounded p-4 mb-3">
          {messages.length === 0 ? (
            <div className="text-gray-400">
              Chat with assistant — try typing or say: “Report a pothole on Road”
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`mb-2 ${m.from === "user" ? "text-right" : ""}`}
              >
                <div
                  className={`inline-block p-2 rounded ${
                    m.from === "user" ? "bg-blue-100" : "bg-gray-100"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input Area with Voice */}
        <div className="flex gap-2 items-center">
          <input
            id="chatInput"
            placeholder="Type your message or use mic..."
            className="flex-1 p-2 border rounded"
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />

          {/*  Mic Button */}
          <button
            onClick={toggleListening}
            className={`px-4 py-2 rounded ${
              listening
                ? "bg-red-500 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
            title="Voice Input"
          >
            {listening ? "🛑" : "🎤"}
          </button>

          <button
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            onClick={handleSend}
          >
            Send
          </button>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <CreateIssueModal
          onClose={() => {
            setShowModal(false);
            fetchComplaints();
          }}
        />
      )}
    </div>
  );
}
