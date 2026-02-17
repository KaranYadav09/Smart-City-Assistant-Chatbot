import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import ChatPanel from "./components/ChatPanel";
import AdminDashboard from "./components/AdminDashboard";
import ProfilePage from "./components/ProfilePage";
import MyReports from "./components/MyReports";
import UserLogin from "./components/UserLogin";
import AdminLogin from "./components/AdminLogin";
import bgImage from "./assets/bg.jpg";
import { motion, AnimatePresence } from "framer-motion";

export default function App() {
  const [role, setRole] = useState(null);
  const [activePage, setActivePage] = useState("landing");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);

  const handleLogout = () => {
    setRole(null);
    setIsLoggedIn(false);
    setActivePage("landing");
    setCurrentUser(null);
  };

  //  Landing Page
  if (activePage === "landing") {
    return (
      <div
        className="relative flex flex-col items-center justify-center min-h-screen px-6"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/*  Blurred & dimmed overlay */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>

        {/* Navbar */}
        <div className="absolute top-6 left-10 flex items-center space-x-2 z-10">
          <h1 className="text-xl font-semibold text-white drop-shadow">
            CityConnect
          </h1>
        </div>

        <div className="absolute top-6 right-10 flex space-x-4 z-10">
          <button
            onClick={() => setShowRoleModal(true)}
            className="text-white font-medium hover:text-blue-300 transition"
          >
            Sign In
          </button>
          <button
            onClick={() => setShowRoleModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg shadow"
          >
            Get Started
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
            Report issues, track city maintenance, and connect with civic
            services through our intelligent chatbot. Making your city better,
            one report at a time.
          </p>

          <div className="mt-10 flex justify-center space-x-4">
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold shadow"
              onClick={() => setShowRoleModal(true)}
            >
              Start Reporting →
            </button>
          </div>
        </div>

        {/*  Sign-In / Role Selection Modal */}
        <AnimatePresence>
          {showRoleModal && (
            <>
              <motion.div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowRoleModal(false)}
              />

              <motion.div
                className="fixed z-50 bg-white rounded-2xl shadow-xl p-8 w-[90%] max-w-md text-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  Login to Your Account
                </h2>
                <p className="text-gray-600 mb-6">Select your role to continue</p>

                <div className="flex flex-col space-y-4">
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold"
                    onClick={() => {
                      setRole("user");
                      setActivePage("userLogin");
                      setShowRoleModal(false);
                    }}
                  >
                    Login as User
                  </button>
                  <button
                    className="bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold"
                    onClick={() => {
                      setRole("admin");
                      setActivePage("adminLogin");
                      setShowRoleModal(false);
                    }}
                  >
                    Login as Admin
                  </button>
                </div>

                <button
                  className="mt-6 text-gray-500 hover:text-gray-700 text-sm"
                  onClick={() => setShowRoleModal(false)}
                >
                  Cancel
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  //  User Login
  if (role === "user" && activePage === "userLogin" && !isLoggedIn) {
    return (
      <UserLogin
        onLogin={(user) => {
          setCurrentUser(user);
          setIsLoggedIn(true);
          setActivePage("user");
        }}
        onBack={() => setActivePage("landing")}
      />
    );
  }

  //  Admin Login
  if (role === "admin" && activePage === "adminLogin" && !isLoggedIn) {
    return (
      <AdminLogin
        onLogin={(admin) => {
          setCurrentUser(admin);
          setIsLoggedIn(true);
          setActivePage("admin");
        }}
        onBack={() => setActivePage("landing")}
      />
    );
  }

  //  User Dashboard
  if (role === "user" && isLoggedIn && currentUser) {
    return (
      <div className="min-h-screen flex relative">
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          role="user"
        />
        <main className="flex-1 p-6 bg-gray-50 overflow-y-auto transition-all duration-300">
          {activePage === "user" && <ChatPanel />}
          {activePage === "myReports" && <MyReports />}
          {activePage === "profile" && (
            <ProfilePage
              user={currentUser}
              setUser={setCurrentUser}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>
    );
  }

  //  Admin Dashboard
  if (role === "admin" && isLoggedIn && currentUser) {
    return (
      <div className="min-h-screen flex relative">
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          role="admin"
        />
        <main className="flex-1 p-6 bg-gray-50 overflow-y-auto transition-all duration-300">
          {activePage === "admin" && <AdminDashboard />}
          <div className="mt-8">
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </main>
      </div>
    );
  }

  return null;
}
