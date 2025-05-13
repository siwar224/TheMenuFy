import React, { useState, useEffect } from "react";
import {
  Sun,
  Moon,
  Bell,
  Globe,
  User,
  Lock,
  Shield,
  CreditCard,
  HelpCircle,
  Settings as SettingsIcon,
  Menu,
  ChevronLeft,
  ChevronDown,
  Check,
  Save,
  X
} from "lucide-react";
import BlurContainer from "../components/blurContainer";
import Button from "../components/button";
import EditProfile from "./editProfile";
import PageLayout from "../components/PageLayout";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState("English");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const languages = ["English", "Français", "Español", "Deutsch", "日本語"];

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case "general":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-white">General Settings</h2>
              {windowWidth < 1024 && (
                <button 
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-lg hover:bg-white/10"
                >
                  <Menu size={20} />
                </button>
              )}
            </div>
            
            {/* Dark Mode Toggle */}
            <div className="bg-white/5 p-4 sm:p-5 rounded-xl border border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="p-2 rounded-lg bg-[#FA8072]/20">
                    {darkMode ? 
                      <Moon className="text-[#FA8072]" size={20} /> : 
                      <Sun className="text-[#FA8072]" size={20} />
                    }
                  </div>
                  <div>
                    <h3 className="text-white font-medium">Dark Mode</h3>
                    <p className="text-white/60 text-sm">Switch between light and dark theme</p>
                  </div>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${darkMode ? "bg-[#FA8072]" : "bg-gray-500"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${darkMode ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>
            </div>

            {/* Notifications Toggle */}
            <div className="bg-white/5 p-4 sm:p-5 rounded-xl border border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="p-2 rounded-lg bg-[#FA8072]/20">
                    <Bell className="text-[#FA8072]" size={20} />
                  </div>
                  <div>
                    <h3 className="text-white font-medium">Notifications</h3>
                    <p className="text-white/60 text-sm">Enable or disable notifications</p>
                  </div>
                </div>
                <button
                  onClick={() => setNotifications(!notifications)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications ? "bg-[#FA8072]" : "bg-gray-500"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${notifications ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>
            </div>
            <div 
  className="flex items-center justify-between bg-white/10 p-4 rounded-lg cursor-pointer hover:bg-white/20 transition-colors"
  onClick={(e) => {
    if (!e.target.closest('button')) {
      navigate("/Settings/list");
    }
  }}
>
  <div className="flex items-center space-x-3">
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      className="lucide lucide-list-collapse-icon lucide-list-collapse"
    >
      <path d="m3 10 2.5-2.5L3 5"/>
      <path d="m3 19 2.5-2.5L3 14"/>
      <path d="M10 6h11"/>
      <path d="M10 12h11"/>
      <path d="M10 18h11"/>
    </svg>
    <span className="text-white">Mes reviews</span>
  </div>
  <button
    onClick={(e) => {
      e.stopPropagation(); 
      navigate("/Settings/list");
    }}
    className="w-12 h-6 flex items-center justify-center rounded-full p-1 bg-white/10 hover:bg-white/20"
  >
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="16" 
      height="16" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6"/>
    </svg>
  </button>
</div>
         



<div 
  className="flex items-center justify-between bg-white/10 p-4 rounded-lg cursor-pointer hover:bg-white/20 transition-colors"
  onClick={(e) => {
    if (!e.target.closest('button')) {
      navigate("/Settings/CommentedReviews");
    }
  }}
>
  <div className="flex items-center space-x-3">
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      className="lucide lucide-list-collapse-icon lucide-list-collapse"
    >
      <path d="m3 10 2.5-2.5L3 5"/>
      <path d="m3 19 2.5-2.5L3 14"/>
      <path d="M10 6h11"/>
      <path d="M10 12h11"/>
      <path d="M10 18h11"/>
    </svg>
    <span className="text-white"> Commented Reviews</span>
  </div>
  <button
    onClick={(e) => {
      e.stopPropagation(); 


      navigate("/Settings/CommentedReviews");
    }}
    className="w-12 h-6 flex items-center justify-center rounded-full p-1 bg-white/10 hover:bg-white/20"
  >
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="16" 
      height="16" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6"/>
    </svg>
  </button>
</div>
            {/* Language Selector */}
            <div className="bg-white/5 p-4 sm:p-5 rounded-xl border border-white/10">
              <div className="relative">
                <div className="flex items-center justify-between cursor-pointer" onClick={() => setIsLanguageOpen(!isLanguageOpen)}>
                  <div className="flex items-center space-x-3 sm:space-x-4">
                    <div className="p-2 rounded-lg bg-[#FA8072]/20">
                      <Globe className="text-[#FA8072]" size={20} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">Language</h3>
                      <p className="text-white/60 text-sm">Select your preferred language</p>
                    </div>
                  </div>
                  <ChevronDown className={`text-white/60 transition-transform ${isLanguageOpen ? "rotate-180" : ""}`} size={18} />
                </div>

                {isLanguageOpen && (
                  <div className="mt-3 ml-12 sm:ml-14 space-y-2">
                    {languages.map((lang) => (
                      <div 
                        key={lang}
                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer ${language === lang ? "bg-[#FA8072]/20" : "hover:bg-white/5"}`}
                        onClick={() => {
                          setLanguage(lang);
                          setIsLanguageOpen(false);
                        }}
                      >
                        <span className="text-white">{lang}</span>
                        {language === lang && <Check className="text-[#FA8072]" size={16} />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button 
                className="flex items-center space-x-2 bg-[#FA8072] hover:bg-[#e67367] text-white font-medium py-2 sm:py-3 px-4 sm:px-6 rounded-lg transition-all duration-300"
                onClick={() => console.log("Settings saved")}
              >
                <Save size={18} />
                <span>Save Changes</span>
              </Button>
            </div>
          </div>
        );
      case "editProfile":
        return <EditProfile />;
      case "security":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-white">Security Settings</h2>
              {windowWidth < 1024 && (
                <button 
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-lg hover:bg-white/10"
                >
                  <Menu size={20} />
                </button>
              )}
            </div>
            {/* Security content would go here */}
          </div>
        );
      default:
        return <div className="text-white">Select a setting category</div>;
    }
  };

  const menuItems = [
    { id: "general", icon: <SettingsIcon size={18} />, label: "General" },
    { id: "editProfile", icon: <User size={18} />, label: "Profile" },
    { id: "security", icon: <Lock size={18} />, label: "Security" },
    { id: "privacy", icon: <Shield size={18} />, label: "Privacy" },
    { id: "billing", icon: <CreditCard size={18} />, label: "Billing" },
    { id: "help", icon: <HelpCircle size={18} />, label: "Help" }
  ];

  const renderSidebar = () => (
    <div
      className={`bg-black/30 backdrop-blur-lg text-white p-4 sm:p-5 transition-all duration-300 ${
        isSidebarOpen ? "w-64" : "w-16 sm:w-20"
      } flex flex-col border-r border-white/10`}
    >
      <div className="flex items-center justify-between mb-6 sm:mb-8">
        {isSidebarOpen && (
          <h2 className="text-xl font-semibold">Settings</h2>
        )}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
        >
          {isSidebarOpen ? <ChevronLeft size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className="space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              if (windowWidth < 1024) {
                setIsMobileMenuOpen(false);
              }
            }}
            className={`flex items-center w-full p-2 sm:p-3 rounded-lg transition-all ${
              activeTab === item.id 
                ? "bg-[#FA8072] text-white" 
                : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className={`${activeTab === item.id ? "text-white" : "text-[#FA8072]"}`}>
              {item.icon}
            </span>
            {isSidebarOpen && (
              <span className="ml-3">{item.label}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <PageLayout>
      <div className="flex w-full min-h-screen">
        {/* Desktop Sidebar */}
        {windowWidth >= 1024 && renderSidebar()}

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && windowWidth < 1024 && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm">
            <div className="h-full w-72 bg-black/30 backdrop-blur-lg text-white p-5 border-r border-white/10">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-semibold">Settings</h2>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-lg hover:bg-white/10"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-1">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex items-center w-full p-3 rounded-lg transition-all ${
                      activeTab === item.id 
                        ? "bg-[#FA8072] text-white" 
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className={`${activeTab === item.id ? "text-white" : "text-[#FA8072]"}`}>
                      {item.icon}
                    </span>
                    <span className="ml-3">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-grow flex justify-center items-start py-8 sm:py-12 px-4 sm:px-6 relative overflow-y-auto">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-10"
            style={{
              backgroundImage: "url('/Profile.jpg')",
              filter: "brightness(0.4)",
            }}
          />
          <BlurContainer className="w-full max-w-3xl p-6 sm:p-8 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10">
            {renderContent()}
          </BlurContainer>
        </main>
      </div>
    </PageLayout>
  );
};

export default Settings;