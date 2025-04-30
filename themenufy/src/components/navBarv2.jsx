import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, Menu, X } from "lucide-react";

const NavbarV2 = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10); // Adjust threshold if needed
    };
  
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    setIsAuthenticated(!!token);

    // Vérifier et scroller vers la section spécifiée dans l'URL lorsque la page est chargée
    if (location.hash) {
      const section = document.querySelector(location.hash);
      if (section) {
        section.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("role");
    setIsAuthenticated(false);
    navigate("/login");
  };

  // Fonction de gestion de la connexion
  const handleLogin = () => {
    // Simuler une connexion réussie
    localStorage.setItem("authToken", "sample_token");  // Remplacer par ton vrai token
    setIsAuthenticated(true);

    // Rediriger vers la page précédente ou vers la page par défaut après la connexion
    const redirectTo = location.state?.from || "/dashboard";  // Rediriger vers /dashboard si aucune page précédente n'est disponible
    navigate(redirectTo);
  };

  const handleScrollToSection = (e, sectionId) => {
    e.preventDefault();  // Empêche le comportement par défaut du lien
    navigate(`/landingpage${sectionId}`);
  };

  return (
    <nav className={`fixed top-0 left-0 w-full px-6 md:px-12 py-4 flex items-center justify-between z-50 text-lg md:text-xl transition-all duration-300 ${
      isScrolled ? "backdrop-blur-md bg-black/50 shadow-md" : "bg-transparent"
    }`}>
        {/* Logo */}
        <div className="flex items-center space-x-4">
          <Link to="/landingpage" className="flex items-center space-x-2">
            <img src="logo.png" alt="Logo" className="h-8" />
            <h1 className="text-2xl font-bold text-white">TheMenuFy</h1>
          </Link>
        </div>

        {/* Hamburger (mobile only) */}
        <button
          className="text-white md:hidden"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

        {/* Links - Desktop */}
        <div className="hidden md:flex flex-grow justify-center space-x-6">
          <div
            onClick={(e) => handleScrollToSection(e, "#home")}
            className="text-white hover:text-[#FA8072] transition cursor-pointer"
          >
            Home
          </div>

          <div
            onClick={(e) => handleScrollToSection(e, "#aboutus")}
            className="text-white hover:text-[#FA8072] transition cursor-pointer"
          >
            About Us
          </div>

          <Link
            to="/MenuPage"
            className="text-white hover:text-[#FA8072] transition cursor-pointer"
          >
            Our Menu
          </Link>

          <div
            onClick={(e) => handleScrollToSection(e, "#services")}
            className="text-white hover:text-[#FA8072] transition cursor-pointer"
          >
            Services
          </div>

          <div
            onClick={(e) => handleScrollToSection(e, "#contact")}
            className="text-white hover:text-[#FA8072] transition cursor-pointer"
          >
            Contact
          </div>
        </div>

        {/* Right section (Search + Sign In/Profile) */}
        <div className="flex items-center space-x-4 md:space-x-4">
          <div className="relative flex-shrink-0">
            <input
              type="text"
              className="bg-white/20 text-white px-4 py-1 rounded-full w-48 focus:outline-none 
                focus:ring-2 focus:ring-[#FA8072] placeholder-white/70"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="relative flex-shrink-0">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="w-9 h-9 flex items-center justify-center bg-white/20 rounded-full hover:ring-2 hover:ring-[#FA8072] transition duration-300"
                >
                  <span className="text-white">👤</span>
                </button>

                {isProfileOpen && (
                  <div className="absolute left-1/2 mt-45 w-48 bg-white/40 backdrop-blur-md shadow-xl rounded-lg py-5 transform -translate-x-1/2 transition-all duration-300 ease-out scale-80 opacity-100">
                    <Link to="/profilePage" className="block px-18 py-2 text-white hover:text-[#FA8072] transition">
                      Profile
                    </Link>
                    <Link to="/settings" className="block px-18 py-2 text-white hover:text-[#FA8072] transition">
                      Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-18 py-2 text-white hover:text-[#FA8072] transition"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            
          </div>
        </div>
      

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-black/90 w-full py-4 px-6 flex flex-col space-y-4 text-white text-center">
          <div
            onClick={(e) => handleScrollToSection(e, "#home")}
            className="text-white hover:text-[#FA8072] transition cursor-pointer"
          >
            Home
          </div>
          <div
            onClick={(e) => handleScrollToSection(e, "#aboutus")}
            className="text-white hover:text-[#FA8072] transition cursor-pointer"
          >
            About Us
          </div>
          <Link
            to="/MenuPage"
            onClick={() => setIsMobileMenuOpen(false)}
            className="hover:text-[#FA8072] cursor-pointer"
          >
            Our Menu
          </Link>
          <div
            onClick={(e) => handleScrollToSection(e, "#services")}
            className="hover:text-[#FA8072] cursor-pointer"
          >
            Services
          </div>
          <div
            onClick={(e) => handleScrollToSection(e, "#contact")}
            className="hover:text-[#FA8072] cursor-pointer"
          >
            Contact
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavbarV2;
