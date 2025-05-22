import { NavLink, Link, useNavigate } from "react-router-dom";
import { Search, User, Menu, X, ChevronDown } from "lucide-react";
import React, { useState, useEffect } from "react";

const NavbarV2 = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState([]);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [profilePicture, setProfilePicture] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchUsers = async () => {
      const token = localStorage.getItem("token");
      if (!searchTerm.trim()) return setResults([]);

      try {
        const res = await fetch(`http://localhost:5000/api/users/search?q=${searchTerm}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setResults(data);
      } catch (err) {
        console.error("Erreur recherche utilisateur:", err);
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchUsers();
    }, 300); // debounce

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);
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

  // Fetch user profile picture on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Check if token exists
        const token = localStorage.getItem("token");
        if (!token) {
          console.log("No authentication token found, user might not be logged in");
          setLoading(false);
          return; // Exit early if no token - user is not logged in
        }
  
        const response = await fetch("http://localhost:5000/api/users/profile", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
  
        if (!response.ok) {
          // Handle different error responses
          if (response.status === 401) {
            console.log("Token expired or invalid, redirecting to login");
            localStorage.removeItem("token"); // Clear invalid token
            localStorage.removeItem("role");
            navigate("/login"); // Redirect to login page
            return;
          }
          throw new Error(`Failed to fetch profile data: ${response.status}`);
        }
  
        const data = await response.json();
        setUser(data);
        // Check if profile picture exists in the response
        if (data.profilePicture) {
          setProfilePicture(data.profilePicture);
        }
      } catch (err) {
        console.error("Profile fetch error:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setProfilePicture(null);
    setUser(null);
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
    { path: "/dishes", label: "Plats" },
    { path: "/cartPage", label: "Panier" },
    { path: "/eventCustomization", label: " Personnalisation event" },
  ];
  
  const recommendationLinks = [
    { path: "/Recommendations", label: "Recommandés" },
    { path: "/SmartRecommendationsPage", label: "Recommandations IA" },
    { path: "/PersonalRecommendationsPage", label: "Ton Recommandation" },
    { path: "/GlobalRecommendations", label: "Populaires" },
        { path: "/mealrecom", label: "diet premium" },
  ];
  
  const aboutLinks = [
    { path: "/reviews", label: "Avis" },
    { path: "/Ajouterdish", label: "Ajoute un plat" },
    { path: "/create-kits", label: "Créer Kit" },
    { path: "/contact", label: "Contact" },
    { path: "/healthyme", label: "healthy me" },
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
        <Link to="/" className="flex items-center space-x-2">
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
        {/* Search bar + dropdown results */}
<div className="relative">
  <input
    type="text"
    className="bg-white text-black px-4 py-1 rounded-full w-48 focus:outline-none focus:ring-2 focus:ring-[#FA8072] transition-all"
    placeholder="Search users..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />
  <Search className="absolute right-3 top-2 text-gray-500" size={20} />

  {results.length > 0 && (
    <div className="absolute top-12 bg-white border rounded-md shadow-md w-60 z-50">
      {results.map((user) => (
        <Link
          key={user._id}
          to={`/user/${user._id}`}
          className="block px-4 py-2 hover:bg-gray-100 text-black"
          onClick={() => setSearchTerm("")}
        >
          {user.firstName} {user.lastName}
        </Link>
      ))}
    </div>
  )}
</div>

        {/* Profile Menu */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={(e) => toggleDropdown(e, "profile")}
            className="w-9 h-9 flex items-center justify-center bg-gray-200 rounded-full hover:ring-2 hover:ring-[#FA8072] transition overflow-hidden"
          >
            {profilePicture ? (
              <img 
                src={profilePicture} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="text-gray-700" size={20} />
            )}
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
          
          {/* Mobile Profile Section with Picture */}
          <div className="mt-4 flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
              {profilePicture ? (
                <img 
                  src={profilePicture} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="text-gray-700" size={18} />
              )}
            </div>
            <div className="flex flex-col">
              <Link
                to="/profilePage"
                className="py-1 text-lg text-white hover:text-[#FA8072]"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Profil
              </Link>
              <Link
                to="/settings"
                className="py-1 text-lg text-white hover:text-[#FA8072]"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Paramètres
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="py-1 text-lg text-white hover:text-[#FA8072] text-left"
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavbarV2;