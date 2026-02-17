import React, { useEffect, useState } from "react";
import axios from "../api/axios";

//  Added for real-time notifications
import { io } from "socket.io-client";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function MyReports() {
  const [complaints, setComplaints] = useState([]);

  //  Socket instance
  const socket = io("http://localhost:5000");

  useEffect(() => {
    fetchComplaints();

    // Example: get userId from localStorage (or login)
    const userId = localStorage.getItem("userId") || "demoUser1";

    //  Register user with backend socket
    socket.emit("register", userId);

    //  Listen for live updates from admin
    socket.on("statusUpdate", (data) => {
      toast.info(data.message, {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "colored",
      });

      // Optional: instantly refresh complaint list after update
      fetchComplaints();
    });

    //  Clean up socket on unmount
    return () => {
      socket.off("statusUpdate");
      socket.disconnect();
    };
  }, []);

  async function fetchComplaints() {
    try {
      const res = await axios.get("/complaints");
      setComplaints(res.data);
    } catch (e) {
      console.error("Error fetching complaints:", e);
    }
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4">My Reports</h2>

      {complaints.length > 0 ? (
        <ul className="divide-y">
          {complaints.map((c) => (
            <li key={c.ticketId || c.id} className="py-3">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold">
                    {c.title}{" "}
                    <span className="text-xs text-gray-500">#{c.ticketId}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {c.category} • {c.severity}
                  </div>
                </div>
                <div
                  className={`text-sm px-2 py-1 rounded ${
                    c.status === "Resolved"
                      ? "bg-green-100 text-green-800"
                      : c.status === "In Progress"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-blue-100 text-blue-800"
                  }`}
                >
                  {c.status}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-gray-400 text-center py-10">No reports yet</div>
      )}

      {/*  Toast notification container */}
      <ToastContainer />
    </div>
  );
}
