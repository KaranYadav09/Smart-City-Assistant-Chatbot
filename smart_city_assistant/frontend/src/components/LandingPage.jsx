import React from "react";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/bg.jpg";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div
      className="relative flex flex-col items-center justify-center min-h-screen px-6"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Dark blurred overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>

      {/* Navbar */}
      <div className="absolute top-6 left-10 flex items-center space-x-2 z-10">
        <img src="/logo.svg" alt="CivicConnect Logo" className="w-8 h-8" />
        <h1 className="text-xl font-semibold text-white drop-shadow">CityConnect</h1>
      </div>

      <div className="absolute top-6 right-10 flex space-x-4 z-10">
        <button
          onClick={() => navigate("/login")}
          className="text-white font-medium hover:text-blue-300 transition"
        >
          Sign In
        </button>
        <button
          onClick={() => navigate("/login")}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg shadow"
        >
          Start Reporting
        </button>
      </div>

      {/* Main Content */}
      <div className="text-center relative z-10 mt-10 text-white">
        <h1 className="text-5xl font-bold drop-shadow-lg">
          Smart City Services,
          <span className="block bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
            One Conversation Away
          </span>
        </h1>
        <p className="mt-6 text-gray-200 max-w-2xl mx-auto text-lg">
          Report issues, track city maintenance, and connect with civic services through our intelligent chatbot.
        </p>
      </div>
    </div>
  );
}
