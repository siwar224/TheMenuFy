import React, { useState } from "react";
import {
  Sun,
  Moon,
  Bell,
  Globe,
  UserCog,
  Settings as SettingsIcon,
  Menu,
  ChevronLeft,
} from "lucide-react";
import BlurContainer from "../components/blurContainer";
import Button from "../components/button";
import EditProfile from "./editProfile";
import PageLayout from "../components/PageLayout";
import Preferences from "../components/PreferencesSettings";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState("English");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const renderContent = () => {
    switch (activeTab) {
      case "general":
        return (
          <div className="space-y-6">
            {/* Dark Mode Toggle */}
            <div className="flex items-center justify-between bg-white/10 p-4 rounded-lg">
              <div className="flex items-center space-x-3">
                {darkMode ? <Moon className="text-yellow-500" size={22} /> : <Sun className="text-yellow-500" size={22} />}
                <span className="text-white">Dark Mode</span>
              </div>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`w-12 h-6 flex items-center rounded-full p-1 ${darkMode ? "bg-yellow-500" : "bg-gray-500"}`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow-md transform ${darkMode ? "translate-x-6" : "translate-x-0"} transition`}
                />
              </button>
            </div>

            {/* Notifications Toggle */}
            <div className="flex items-center justify-between bg-white/10 p-4 rounded-lg">
              <div className="flex items-center space-x-3">
                <Bell className="text-yellow-500" size={22} />
                <span className="text-white">Notifications</span>
              </div>
              <button
                onClick={() => setNotifications(!notifications)}
                className={`w-12 h-6 flex items-center rounded-full p-1 ${notifications ? "bg-yellow-500" : "bg-gray-500"}`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow-md transform ${notifications ? "translate-x-6" : "translate-x-0"} transition`}
                />
              </button>
            </div>

            {/* Language Selector */}
            <div className="flex items-center justify-between bg-white/10 p-4 rounded-lg">
              <div className="flex items-center space-x-3">
                <Globe className="text-yellow-500" size={22} />
                <span className="text-white">Language</span>
              </div>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-white border border-gray-300 rounded-md px-2 py-1 focus:outline-none"
              >
                <option className="text-black" value="English">English</option>
                <option className="text-black" value="Français">Français</option>
                <option className="text-black" value="Español">Español</option>
              </select>
            </div>

            <Button className="w-full bg-transparent hover:bg-yellow-500 text-yellow-500 hover:text-white border-2 border-yellow-500 font-semibold py-3 px-6 rounded-full transition-all duration-300">
              Save Settings
            </Button>
          </div>
        );
      case "editProfile":
        return <EditProfile />;
      case "preferences":
  return <Preferences />;

      default:
        return <div className="text-white">Select a setting category</div>;
    }
  };

  return (
    <PageLayout>
      <div className="flex w-full min-h-screen">
        {/* Sidebar */}
        <div
          className={`bg-black/30 backdrop-blur-lg text-white p-4 transition-all duration-300 ${
            isSidebarOpen ? "w-64" : "w-20"
          } flex flex-col`}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-2xl font-bold transition-all ${!isSidebarOpen && "opacity-0 w-0 overflow-hidden"}`}>
              Settings
            </h2>
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              {isSidebarOpen ? <ChevronLeft size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => setActiveTab("general")}
              className={`flex items-center w-full px-4 py-2 rounded-md transition-all hover:bg-yellow-500 hover:text-black ${
                activeTab === "general" ? "bg-yellow-500 text-black" : ""
              }`}
            >
              <SettingsIcon size={18} className="mr-2" />
              {isSidebarOpen && <span>General</span>}
            </button>
            <button
              onClick={() => setActiveTab("editProfile")}
              className={`flex items-center w-full px-4 py-2 rounded-md transition-all hover:bg-yellow-500 hover:text-black ${
                activeTab === "editProfile" ? "bg-yellow-500 text-black" : ""
              }`}
            >
              <UserCog size={18} className="mr-2" />
              {isSidebarOpen && <span>Edit Profile</span>}
            </button>
            <button
              onClick={() => setActiveTab("preferences")}
              className={`flex items-center w-full px-4 py-2 rounded-md transition-all hover:bg-yellow-500 hover:text-black ${
                activeTab === "preferences" ? "bg-yellow-500 text-black" : ""
              }`}
            >
              <UserCog size={18} className="mr-2" />
              {isSidebarOpen && <span>preferences</span>}
            </button>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-grow flex justify-center items-center py-12 px-6 relative">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-10"
            style={{
              backgroundImage: "url('/Profile.jpg')",
              boxShadow: "inset 0 0 0 2000px rgba(0, 0, 0, 0.3)",
            }}
          />
          <BlurContainer className="w-full max-w-2xl p-8 rounded-2xl bg-white/10 backdrop-blur-xl text-white">
            {renderContent()}
          </BlurContainer>
        </main>
      </div>
    </PageLayout>
  );
};

export default Settings;
