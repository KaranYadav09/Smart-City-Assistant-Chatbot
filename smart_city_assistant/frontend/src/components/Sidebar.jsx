import React, { useState } from "react";
import {
  User,
  MessageSquare,
  LayoutDashboard,
  Menu,
  X,
  FileText,
} from "lucide-react";

export default function Sidebar({
  activePage,
  setActivePage,
  role,
  reportStats,
}) {
  const [isOpen, setIsOpen] = useState(true);
  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* 🔹 Mobile Toggle Button */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 bg-blue-600 text-white p-2 rounded-lg shadow"
        onClick={toggleSidebar}
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* 🔹 Sidebar */}
      <aside
        className={`${
          isOpen ? "w-72" : "w-20"
        } bg-white border-r px-4 py-6 fixed md:static inset-y-0 left-0 transform transition-all duration-300 ease-in-out z-40 flex flex-col justify-between`}
      >
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center text-white font-bold">
              CC
            </div>
            {isOpen && (
              <div>
                <h2 className="font-bold">CityConnect</h2>
                <div className="text-sm text-gray-500">
                  Smart City Assistant
                </div>
              </div>
            )}
          </div>

          {/* User Sidebar */}
          {role === "user" && (
            <>
              <button
                className={`w-full flex items-center gap-3 text-left p-2 rounded ${
                  activePage === "user"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-700"
                }`}
                onClick={() => setActivePage("user")}
              >
                <MessageSquare className="w-5 h-5" />
                {isOpen && <span>Chat Assistant</span>}
              </button>

              <button
                className={`w-full flex items-center gap-3 text-left p-2 rounded mt-2 ${
                  activePage === "myReports"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-700"
                }`}
                onClick={() => setActivePage("myReports")}
              >
                <FileText className="w-5 h-5" />
                {isOpen && <span>My Reports</span>}
              </button>

              {isOpen && (
                <div className="px-3 py-4 space-y-3">
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-xs font-medium text-green-800 mb-1">
                      Emergency Services
                    </p>
                    <p className="text-lg font-bold text-green-700">1916</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-xs font-medium text-blue-800 mb-1">
                      City Helpline
                    </p>
                    <p className="text-lg font-bold text-blue-700">112</p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Admin Sidebar */}
          {role === "admin" && (
            <>
              <button
                className={`w-full flex items-center gap-3 text-left p-2 rounded ${
                  activePage === "admin"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-700"
                }`}
                onClick={() => setActivePage("admin")}
              >
                <LayoutDashboard className="w-5 h-5" />
                {isOpen && <span>Admin Dashboard</span>}
              </button>
            </>
          )}
        </div>

        {/* Bottom Section */}
        {role === "user" && (
          <div>
            <button
              className={`w-full flex items-center gap-3 text-left p-2 rounded mt-6 ${
                activePage === "profile"
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700"
              }`}
              onClick={() => setActivePage("profile")}
            >
              <User className="w-5 h-5" />
              {isOpen && <span>My Profile</span>}
            </button>
          </div>
        )}
      </aside>

      {/* Overlay for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 md:hidden z-30"
          onClick={toggleSidebar}
        ></div>
      )}
    </>
  );
}
