import React, { useState, useEffect } from "react";
import { User, Mail, Calendar, LogOut } from "lucide-react";
import axios from "../api/axios";
import { io } from "socket.io-client";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ProfilePage({ user: currentUser, setUser, onLogout }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("submitted");
  const [fullName, setFullName] = useState(currentUser?.full_name || "");

  //  Create Socket.IO connection
  const socket = io("http://localhost:5000");

  useEffect(() => {
    if (!currentUser) return;

    setFullName(currentUser.full_name);

    const fetchIssues = async () => {
      try {
        const res = await axios.get("/complaints");
        const userIssues = res.data.filter(
          (i) => i.createdBy === currentUser.email || !i.createdBy
        );
        setIssues(userIssues);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching complaints:", err);
        setLoading(false);
      }
    };

    // Initial fetch + regular refresh every 10s
    fetchIssues();
    const interval = setInterval(fetchIssues, 10000);

    //  Register user + listen for live updates
    socket.emit("register", currentUser.email);
    socket.on("statusUpdate", (data) => {
      toast.info(data.message, {
        position: "top-right",
        autoClose: 3000,
        theme: "colored",
      });
      fetchIssues();
    });

    return () => {
      clearInterval(interval);
      socket.off("statusUpdate");
      socket.disconnect();
    };
  }, [currentUser]);

  const handleFullNameChange = (e) => {
    setFullName(e.target.value);
    setUser({ ...currentUser, full_name: e.target.value });
  };

  if (!currentUser || loading) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-600 text-lg">
        Loading profile...
      </div>
    );
  }

  //  Compute stats
  const getIssueStats = () => ({
    total: issues.length,
    submitted: issues.filter(
      (i) =>
        i.status === "Pending" ||
        i.status === "submitted" ||
        i.status === "Acknowledged"
    ).length,
    inProgress: issues.filter(
      (i) => i.status === "in_progress" || i.status === "In Progress"
    ).length,
    resolved: issues.filter(
      (i) =>
        i.status === "resolved" ||
        i.status === "closed" ||
        i.status === "Resolved"
    ).length,
  });

  const stats = getIssueStats();

  //  Filter by tab
  const filteredIssues = issues.filter((i) => {
    if (activeTab === "submitted")
      return (
        i.status === "Pending" ||
        i.status === "submitted" ||
        i.status === "Acknowledged"
      );
    if (activeTab === "in_progress")
      return i.status === "in_progress" || i.status === "In Progress";
    if (activeTab === "resolved")
      return (
        i.status === "resolved" ||
        i.status === "closed" ||
        i.status === "Resolved"
      );
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-2">
            Manage your account and view your activity
          </p>
        </div>

        {/*  Profile info and summary side by side */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 lg:col-span-2">
            <div className="p-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold">Personal Information</h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                  {fullName?.[0] || currentUser.email[0].toUpperCase()}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {fullName}
                  </h2>
                  <span className="inline-block px-2 py-1 bg-gray-100 rounded-full text-xs font-medium mt-1">
                    {currentUser.role}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-2 text-gray-600 mb-2 text-sm font-medium">
                    <Mail className="w-4 h-4" /> Email
                  </label>
                  <input
                    value={currentUser.email}
                    disabled
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-700"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-gray-600 mb-2 text-sm font-medium">
                    <User className="w-4 h-4" /> Full Name
                  </label>
                  <input
                    value={fullName}
                    onChange={handleFullNameChange}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-700"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-gray-600 mb-2 text-sm font-medium">
                    <Calendar className="w-4 h-4" /> Member Since
                  </label>
                  <input
                    value={new Date(currentUser.created_date).toLocaleDateString()}
                    disabled
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-700"
                  />
                </div>
              </div>

              <button
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 text-red-600 border border-red-200 rounded-lg px-4 py-2 hover:bg-red-50 transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>

          {/* Activity Summary */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-4 border-b border-gray-100">
                <h3 className="text-lg font-semibold">Activity Summary</h3>
              </div>
              <div className="p-4 space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600 font-medium">
                    Total Reports
                  </p>
                  <p className="text-3xl font-bold text-blue-700 mt-1">
                    {stats.total}
                  </p>
                </div>

                <div className="p-4 bg-orange-50 rounded-lg">
                  <p className="text-sm text-orange-600 font-medium">
                    In Progress
                  </p>
                  <p className="text-3xl font-bold text-orange-700 mt-1">
                    {stats.inProgress}
                  </p>
                </div>

                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-600 font-medium">Resolved</p>
                  <p className="text-3xl font-bold text-green-700 mt-1">
                    {stats.resolved}
                  </p>
                </div>

                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-600 font-medium">
                    Pending / Acknowledged
                  </p>
                  <p className="text-3xl font-bold text-purple-700 mt-1">
                    {stats.submitted}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/*  Full-width Reports Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-8">
          <div className="p-4 border-b border-gray-100 flex gap-4 flex-wrap">
            <button
              className={`px-3 py-1 rounded ${
                activeTab === "submitted" ? "bg-blue-100" : ""
              }`}
              onClick={() => setActiveTab("submitted")}
            >
              Submitted
            </button>
            <button
              className={`px-3 py-1 rounded ${
                activeTab === "in_progress" ? "bg-orange-100" : ""
              }`}
              onClick={() => setActiveTab("in_progress")}
            >
              In Progress
            </button>
            <button
              className={`px-3 py-1 rounded ${
                activeTab === "resolved" ? "bg-green-100" : ""
              }`}
              onClick={() => setActiveTab("resolved")}
            >
              Resolved
            </button>
          </div>

          <div className="p-4 overflow-x-auto">
            {filteredIssues.length === 0 ? (
              <p className="text-gray-500 text-sm">
                No reports in this category.
              </p>
            ) : (
              <table className="min-w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-gray-700">
                    <th className="p-2 border-b">Ticket ID</th>
                    <th className="p-2 border-b">Title</th>
                    <th className="p-2 border-b">Category</th>
                    <th className="p-2 border-b">Status</th>
                    <th className="p-2 border-b">Created At</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIssues.map((i) => (
                    <tr key={i.ticketId} className="hover:bg-gray-50">
                      <td className="p-2 border-b">{i.ticketId}</td>
                      <td className="p-2 border-b">{i.title}</td>
                      <td className="p-2 border-b">{i.category}</td>
                      <td className="p-2 border-b">{i.status}</td>
                      <td className="p-2 border-b">
                        {new Date(i.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
