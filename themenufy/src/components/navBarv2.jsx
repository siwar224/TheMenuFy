import { Link, useNavigate } from "react-router-dom";
import { Search, User, Menu, X } from "lucide-react";
import React, { useState, useEffect } from "react";

const NavbarV2 = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setIsAuthenticated(false);
    navigate("/login");
  };

  return (
    <nav
      className={`fixed top-0 left-0 w-full px-6 md:px-12 py-4 flex items-center justify-between z-50 text-lg md:text-xl transition-all duration-300 ${
        isScrolled ? "backdrop-blur-md bg-black/50 shadow-md" : "bg-transparent"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center space-x-4">
        <Link to="/landingpage" className="flex items-center space-x-2">
          <img src="logo.png" alt="Logo" className="h-8" />
          <h1 className="text-2xl font-bold text-white">TheMenuFy</h1>
        </Link>
      </div>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="md:hidden text-white"
      >
        {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      {/* Desktop Navigation Links */}
      <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 space-x-8">
        {isAuthenticated ? (
          <>
            <Link to="/landingpage" className="text-white hover:text-[#FA8072] transition">
              Home
            </Link>
            <Link to="/kits-repas" className="text-white hover:text-[#FA8072] transition">
              Our Menu
            </Link>
            <Link to="/event-customization" className="text-white hover:text-[#FA8072] transition">
            Event Kits
            </Link>
            <Link to="/about" className="text-white hover:text-[#FA8072] transition">
              About
            </Link>
            <Link to="/contact" className="text-white hover:text-[#FA8072] transition">
              Contact
            </Link>
          </>
        ) : (
          <>
            <Link to="/login" className="text-white hover:text-[#FA8072] transition">
              Login
            </Link>
            <Link to="/register" className="text-white hover:text-[#FA8072] transition">
              Register
            </Link>
          </>
        )}
      </div>

      {/* Right Section */}
      {isAuthenticated && (
        <div className="hidden md:flex items-center space-x-6">
          {/* Search Bar */}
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

          {/* Profile Icon */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="relative w-9 h-9 flex items-center justify-center bg-gray-200 rounded-full hover:ring-2 hover:ring-[#FA8072] transition"
            >
              <User className="text-gray-700" size={20} />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-lg py-2">
                <Link to="/ProfilePage" className="block px-4 py-2 text-gray-700 hover:text-[#FA8072]">
                  Profile
                </Link>
                <Link to="/settings" className="block px-4 py-2 text-gray-700 hover:text-[#FA8072]">
                  Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-gray-700 hover:text-[#FA8072]"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-black/90 text-white flex flex-col items-center space-y-6 py-6">
          {isAuthenticated ? (
            <>
              <Link to="/recommended" className="text-lg hover:text-[#FA8072]">
                Recommandés
              </Link>
              <Link to="/smart-recommendations" className="text-white hover:text-yellow-500">
                Reco. Intelligentes
              </Link>
              <Link to="/" className="text-lg hover:text-[#FA8072]" onClick={() => setIsMobileMenuOpen(false)}>
                Home
              </Link>
              <Link to="/kits-repas" className="text-lg hover:text-[#FA8072]" onClick={() => setIsMobileMenuOpen(false)}>
                Our Menu
              </Link>
              <Link to="/about" className="text-lg hover:text-[#FA8072]" onClick={() => setIsMobileMenuOpen(false)}>
                About
              </Link>
              <Link to="/contact" className="text-lg hover:text-[#FA8072]" onClick={() => setIsMobileMenuOpen(false)}>
                Contact
              </Link>
              
            </>
          ) : (
            <>
              <Link to="/login" className="text-lg hover:text-[#FA8072]" onClick={() => setIsMobileMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="text-lg hover:text-[#FA8072]" onClick={() => setIsMobileMenuOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default NavbarV2;