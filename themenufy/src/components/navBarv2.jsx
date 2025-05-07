import { NavLink, Link, useNavigate } from "react-router-dom";
import { Search, User, Menu, X, ChevronDown } from "lucide-react";
import React, { useState, useEffect } from "react";

const NavbarV2 = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Close dropdowns when clicking outside
    const handleClickOutside = () => {
      setActiveDropdown(null);
    };
    
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const toggleDropdown = (e, dropdownName) => {
    e.stopPropagation(); // Prevent the document click handler from firing
    setActiveDropdown(activeDropdown === dropdownName ? null : dropdownName);
  };

  // Grouped nav links
  const mainNavLinks = [
    { path: "/landingpage", label: "Accueil" },
    { path: "/kits-repas", label: "Kits Repas" },
    { path: "/menuPage", label: "Menu" },
    { path: "/cartPage", label: "Panier" },
  ];
  
  const recommendationLinks = [
    { path: "/Recommendations", label: "Recommandés" },
    { path: "/SmartRecommendationsPage", label: "Recommandations IA" },
    { path: "/PersonalRecommendationsPage", label: "Ton Recommandation" },
    { path: "/GlobalRecommendations", label: "Populaires" },
  ];
  
  const aboutLinks = [
    { path: "/reviews", label: "Avis" },
    { path: "/create-kits", label: "Créer Kit" },
    { path: "/contact", label: "Contact" },
    { path: "/about", label: "À propos" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 w-full px-6 md:px-12 py-4 flex items-center z-50 text-lg md:text-xl transition-all duration-300 ${
        isScrolled ? "backdrop-blur-md bg-black/50 shadow-md" : "bg-transparent"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center space-x-4 w-1/4">
        <Link to="/landingpage" className="flex items-center space-x-2">
          <img src="logo.png" alt="Logo" className="h-8" />
          <h1 className="text-2xl font-bold text-white">TheMenuFy</h1>
        </Link>
      </div>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="md:hidden text-white ml-auto"
      >
        {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      {/* Desktop Nav */}
      <div className="hidden md:flex items-center justify-center space-x-6 flex-1">
        {/* Main Navigation Links */}
        {mainNavLinks.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `transition hover:text-[#FA8072] ${
                isActive ? "text-[#FA8072]" : "text-white"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}

        {/* Recommendations Dropdown */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button 
            className={`flex items-center space-x-1 transition hover:text-[#FA8072] ${
              activeDropdown === "recommendations" ? "text-[#FA8072]" : "text-white"
            }`}
            onClick={(e) => toggleDropdown(e, "recommendations")}
          >
            <span>Recommandations</span>
            <ChevronDown size={16} />
          </button>
          
          {activeDropdown === "recommendations" && (
            <div className="absolute left-0 mt-2 w-56 bg-black/90 shadow-lg rounded-lg py-2">
              {recommendationLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `block px-4 py-2 transition ${
                      isActive ? "text-[#FA8072]" : "text-white hover:text-[#FA8072]"
                    }`
                  }
                  onClick={() => setActiveDropdown(null)}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {/* About Dropdown */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button 
            className={`flex items-center space-x-1 transition hover:text-[#FA8072] ${
              activeDropdown === "about" ? "text-[#FA8072]" : "text-white"
            }`}
            onClick={(e) => toggleDropdown(e, "about")}
          >
            <span>Plus</span>
            <ChevronDown size={16} />
          </button>
          
          {activeDropdown === "about" && (
            <div className="absolute left-0 mt-2 w-40 bg-black/90 shadow-lg rounded-lg py-2">
              {aboutLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `block px-4 py-2 transition ${
                      isActive ? "text-[#FA8072]" : "text-white hover:text-[#FA8072]"
                    }`
                  }
                  onClick={() => setActiveDropdown(null)}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          )}
        </div>


      </div>

      {/* Search and Profile Section */}
      <div className="hidden md:flex items-center space-x-4 w-1/4 justify-end">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            className="bg-white text-black px-4 py-1 rounded-full w-48 focus:outline-none focus:ring-2 focus:ring-[#FA8072] transition-all"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute right-3 top-2 text-gray-500" size={20} />
        </div>

        {/* Profile Menu */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={(e) => toggleDropdown(e, "profile")}
            className="w-9 h-9 flex items-center justify-center bg-gray-200 rounded-full hover:ring-2 hover:ring-[#FA8072] transition"
          >
            <User className="text-gray-700" size={20} />
          </button>

          {activeDropdown === "profile" && (
            <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-lg py-2">
              <Link
                to="/profilePage"
                className="block px-4 py-2 text-gray-700 hover:text-[#FA8072]"
                onClick={() => setActiveDropdown(null)}
              >
                Profil
              </Link>
              <Link
                to="/settings"
                className="block px-4 py-2 text-gray-700 hover:text-[#FA8072]"
                onClick={() => setActiveDropdown(null)}
              >
                Paramètres
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setActiveDropdown(null);
                }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:text-[#FA8072]"
              >
                Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Nav with Collapsible Sections */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-black/90 text-white flex flex-col items-center py-6">
          {/* Main Links for Mobile */}
          {mainNavLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `py-2 text-lg transition ${
                  isActive ? "text-[#FA8072]" : "text-white"
                }`
              }
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          
          {/* Mobile Recommendations Dropdown */}
          <div className="w-full flex flex-col items-center">
            <button 
              className={`py-2 flex items-center space-x-1 text-lg ${
                activeDropdown === "mobile-recommendations" ? "text-[#FA8072]" : "text-white"
              }`}
              onClick={(e) => toggleDropdown(e, "mobile-recommendations")}
            >
              <span>Recommandations</span>
              <ChevronDown size={16} />
            </button>
            
            {activeDropdown === "mobile-recommendations" && (
              <div className="w-full flex flex-col items-center bg-black/50 py-2">
                {recommendationLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) =>
                      `py-2 text-base transition ${
                        isActive ? "text-[#FA8072]" : "text-white"
                      }`
                    }
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
          
          {/* Mobile About Dropdown */}
          <div className="w-full flex flex-col items-center">
            <button 
              className={`py-2 flex items-center space-x-1 text-lg ${
                activeDropdown === "mobile-about" ? "text-[#FA8072]" : "text-white"
              }`}
              onClick={(e) => toggleDropdown(e, "mobile-about")}
            >
              <span>Plus</span>
              <ChevronDown size={16} />
            </button>
            
            {activeDropdown === "mobile-about" && (
              <div className="w-full flex flex-col items-center bg-black/50 py-2">
                {aboutLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) =>
                      `py-2 text-base transition ${
                        isActive ? "text-[#FA8072]" : "text-white"
                      }`
                    }
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
          
          {/* Mobile Search */}
          <div className="relative mt-4 w-3/4">
            <input
              type="text"
              className="bg-white text-black px-4 py-2 rounded-full w-full focus:outline-none focus:ring-2 focus:ring-[#FA8072]"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute right-3 top-3 text-gray-500" size={20} />
          </div>
          
          {/* Mobile Profile Links */}
          <Link
            to="/profilePage"
            className="py-2 mt-4 text-lg text-white hover:text-[#FA8072]"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Profil
          </Link>
          <Link
            to="/settings"
            className="py-2 text-lg text-white hover:text-[#FA8072]"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Paramètres
          </Link>
          <button
            onClick={() => {
              handleLogout();
              setIsMobileMenuOpen(false);
            }}
            className="py-2 text-lg text-white hover:text-[#FA8072]"
          >
            Déconnexion
          </button>
        </div>
      )}
    </nav>
  );
};

export default NavbarV2;