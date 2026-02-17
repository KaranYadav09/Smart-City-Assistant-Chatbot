import React, { useEffect, useState } from "react";
import axios from "../api/axios";
import { io } from "socket.io-client";

export default function AdminDashboard({ setReportStats }) {
  const [reports, setReports] = useState([]);
  const socket = io("http://localhost:5000"); // 🔹 your backend socket URL

  useEffect(() => {
    fetchReports();

    // 🔹 Listen for live updates
    socket.on("reportUpdated", () => {
      fetchReports();
    });
    socket.on("newReport", () => {
      fetchReports();
    });

    return () => socket.disconnect();
  }, []);

  async function fetchReports() {
    try {
      const res = await axios.get("/admin/reports");
      const data = res.data;
      setReports(data);

      // 🔹 Update Sidebar stats in real-time
      if (setReportStats) {
        const total = data.length;
        const pending = data.filter((r) => r.status !== "Resolved").length;
        setReportStats({ total, pending });
      }
    } catch (e) {
      console.error("Error fetching reports:", e);
    }
  }

  async function updateStatus(ticketId, status) {
    try {
      await axios.post("/admin/update-status", { ticketId, status });
      socket.emit("reportStatusChanged"); // Notify backend of change
      fetchReports();
    } catch (e) {
      console.error("Error updating status:", e);
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

      <div className="grid gap-4">
        {reports.length > 0 ? (
          reports.map((r) => (
            <div
              key={r.ticketId}
              className="bg-white p-4 rounded-lg shadow flex justify-between items-start"
            >
              <div>
                <div className="text-lg font-semibold">
                  {r.title}{" "}
                  <span className="text-xs text-gray-500">#{r.ticketId}</span>
                </div>
                <div className="text-sm text-gray-500">
                  {r.category} • {r.severity} •{" "}
                  {new Date(r.createdAt).toLocaleString()}
                </div>
                <div className="mt-2 text-sm text-gray-700">
                  {r.description}
                </div>
              </div>

              <div className="flex flex-col gap-2 items-end">
                <div
                  className={`px-3 py-1 rounded text-sm font-medium ${
                    r.status === "Resolved"
                      ? "bg-green-100 text-green-700"
                      : r.status === "In Progress"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {r.status}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => updateStatus(r.ticketId, "Acknowledged")}
                    className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                  >
                    Acknowledge
                  </button>
                  <button
                    onClick={() => updateStatus(r.ticketId, "In Progress")}
                    className="px-2 py-1 bg-yellow-100 hover:bg-yellow-200 rounded text-sm"
                  >
                    In Progress
                  </button>
                  <button
                    onClick={() => updateStatus(r.ticketId, "Resolved")}
                    className="px-2 py-1 bg-green-100 hover:bg-green-200 rounded text-sm"
                  >
                    Resolve
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-gray-500 text-center py-8">No reports yet.</div>
        )}
      </div>
    </div>
  );
}
