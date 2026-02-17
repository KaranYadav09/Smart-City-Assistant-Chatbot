import React from "react";
import { useNavigate } from "react-router-dom";

export default function LoginRolePage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col justify-center items-center h-screen space-y-8 relative bg-gray-100">
      <h1 className="text-3xl font-bold text-gray-800">Login to Your Account</h1>
      <div className="flex gap-6">
        <button
          onClick={() => navigate("/user-login")}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg shadow hover:bg-blue-700 transition"
        >
          Login as User
        </button>
        <button
          onClick={() => navigate("/admin-login")}
          className="bg-green-600 text-white px-8 py-3 rounded-lg shadow hover:bg-green-700 transition"
        >
          Login as Admin
        </button>
      </div>
      <button
        onClick={() => navigate("/")}
        className="text-gray-500 hover:text-gray-700 text-sm mt-4"
      >
        Back to Home
      </button>
    </div>
  );
}
