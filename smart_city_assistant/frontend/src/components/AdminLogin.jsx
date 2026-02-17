import React, { useState } from "react";
import bgImage from "../assets/bg.jpg"; 

export default function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    // Simple admin credential check
    if (email === "admin@city.com" && password === "admin123") {
      const admin = {
        email: email,
        full_name: "Admin User",
        role: "admin",
        created_date: new Date().toISOString(),
      };
      onLogin(admin);
    } else {
      alert("Invalid admin credentials!");
    }
  };

  return (
    <div
      className="flex justify-center items-center h-screen bg-cover bg-center relative"
      style={{
        backgroundImage: `url(${bgImage})`,
      }}
    >
      {/*  Semi-transparent dark overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-40"></div>

      {/* Login card */}
      <form
        onSubmit={handleSubmit}
        className="relative z-10 bg-white bg-opacity-90 backdrop-blur-md p-8 rounded-2xl shadow-lg w-96"
      >
        <h2 className="text-2xl font-bold mb-5 text-center text-gray-800">
          Admin Login
        </h2>

        <input
          type="email"
          placeholder="Admin Email"
          className="border p-2 w-full mb-3 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="border p-2 w-full mb-5 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          type="submit"
          className="bg-green-600 text-white w-full py-2 rounded font-semibold hover:bg-green-700 transition"
        >
          Login
        </button>
      </form>
    </div>
  );
}
