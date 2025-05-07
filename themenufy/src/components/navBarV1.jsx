import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, Menu, X, User, Settings, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const NavbarV1 = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
        setIsSearchExpanded(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle authentication check and hash navigation
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    setIsAuthenticated(!!token);

    if (location.hash) {
      const section = document.querySelector(location.hash);
      if (section) {
        setTimeout(() => {
          section.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    }
  }, [location]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target) && windowWidth < 768) {
        setIsSearchExpanded(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [windowWidth]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("role");
    setIsAuthenticated(false);
    setIsProfileOpen(false);
    navigate("/login");
  };

  const handleLogin = () => {
    localStorage.setItem("authToken", "sample_token");
    setIsAuthenticated(true);
    const redirectTo = location.state?.from || "/dashboard";
    navigate(redirectTo);
  };

  const handleScrollToSection = (e, sectionId) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    navigate(`/landingpage${sectionId}`);
  };

  const toggleSearch = () => {
    setIsSearchExpanded(!isSearchExpanded);
    if (!isSearchExpanded) {
      setTimeout(() => {
        searchRef.current?.querySelector('input')?.focus();
      }, 100);
    }
  };

  const navLinks = [
    { id: "home", label: "Home" },
    { id: "aboutus", label: "About Us" },
    { id: "services", label: "Services" },
    { id: "contact", label: "Contact" },
  ];

  const mobileMenuVariants = {
    open: { 
      opacity: 1,
      height: "100vh",
      transition: { 
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    },
    closed: { 
      opacity: 0,
      height: 0,
      transition: { 
        staggerChildren: 0.05,
        staggerDirection: -1,
        when: "afterChildren"
      }
    }
  };

  const mobileLinkVariants = {
    open: { 
      y: 0,
      opacity: 1,
      transition: {
        y: { stiffness: 1000, velocity: -100 }
      }
    },
    closed: { 
      y: 50,
      opacity: 0,
      transition: {
        y: { stiffness: 1000 }
      }
    }
  };

  const searchVariants = {
    expanded: { width: "200px", opacity: 1 },
    collapsed: { width: "0px", opacity: 0 }
  };
  

  // Ne pas afficher la navbar sur les pages de login et register
  if (location.pathname === "/login" || location.pathname === "/register") {
    return null; // Retourne rien, donc la navbar n'est pas rendue
  }
  return (
    <motion.nav 
    className={`fixed top-0 left-0 w-full px-4 sm:px-6 md:px-12 py-3 flex items-center justify-between z-50 text-lg transition-colors duration-300 ${
      scrolled ? "bg-black/40 backdrop-blur-md" : "bg-transparent"
    }`}
    initial={{ y: -100 }}
    animate={{ y: 0 }}
    transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {/* Logo */}
      <motion.div 
        className="flex items-center space-x-2 md:space-x-4 z-50"
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 400 }}
      >
        <Link to="/" className="flex items-center space-x-2" onClick={() => setIsMobileMenuOpen(false)}>
          <img src="logo.png" alt="Logo" className="h-8" />
          <h1 className="text-xl md:text-2xl font-bold text-white">TheMenuFy</h1>
        </Link>
      </motion.div>

      {/* Mobile Menu Button */}
      <div className="flex items-center space-x-4 md:space-x-6">
        {/* Mobile Search Button */}
        {windowWidth < 768 && (
          <motion.button
            onClick={toggleSearch}
            className="text-white md:hidden z-50"
            whileTap={{ scale: 0.9 }}
          >
            <Search size={24} />
          </motion.button>
        )}

        {/* Hamburger (mobile only) */}
        <button
          className="text-white md:hidden z-50"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? (
            <X size={28} className="transition-transform duration-300" />
          ) : (
            <Menu size={28} className="transition-transform duration-300" />
          )}
        </button>
      </div>

      {/* Links - Desktop */}
      <div className="hidden md:flex flex-grow justify-center space-x-6 lg:space-x-8 mx-4">
        {navLinks.map((link) => (
          <motion.div
            key={link.id}
            onClick={(e) => handleScrollToSection(e, `#${link.id}`)}
            className="relative text-white hover:text-[#FA8072] transition cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {link.label}
            {location.pathname.includes(link.id) && (
              <motion.div 
                className="absolute bottom-0 left-0 w-full h-0.5 bg-[#FA8072]"
                layoutId="navIndicator"
              />
            )}
          </motion.div>
        ))}
      </div>

      {/* Right section (Search + Sign In/Profile) */}
      <div className="hidden md:flex items-center space-x-4 md:space-x-6">
        {/* Search - Desktop */}
        <motion.div 
          className="relative flex-shrink-0"
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <input
            type="text"
            className="bg-white/20 text-white px-4 py-2 rounded-full w-48 focus:outline-none 
              focus:ring-2 focus:ring-[#FA8072] placeholder-white/70 transition-all duration-300"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search 
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/70" 
            size={18} 
          />
        </motion.div>

        {/* Profile/Sign In */}
        <div className="relative flex-shrink-0" ref={profileRef}>
          {isAuthenticated ? (
            <div className="flex items-center space-x-4">
              <motion.button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="w-10 h-10 flex items-center justify-center bg-white/20 rounded-full hover:ring-2 hover:ring-[#FA8072] transition-all duration-300"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <User className="text-white" size={20} />
              </motion.button>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div 
                    className="absolute right-0 mt-2 w-56 bg-white/40 backdrop-blur-lg shadow-xl rounded-lg py-2 overflow-hidden"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Link 
                      to="/EditProfile" 
                      className="flex items-center px-4 py-3 text-white hover:bg-white/20 transition-all duration-200"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <User className="mr-3" size={18} />
                      Profile
                    </Link>
                    <Link 
                      to="/settings" 
                      className="flex items-center px-4 py-3 text-white hover:bg-white/20 transition-all duration-200"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <Settings className="mr-3" size={18} />
                      Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full text-left px-4 py-3 text-white hover:bg-white/20 transition-all duration-200"
                    >
                      <LogOut className="mr-3" size={18} />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link 
                to="/login" 
                className="text-white hover:text-[#FA8072] transition-all duration-300 cursor-pointer px-4 py-2 rounded-lg hover:bg-white/10"
              >
                Sign In
              </Link>
            </motion.div>
          )}
        </div>
      </div>

      {/* Mobile Search Bar */}
      {windowWidth < 768 && (
        <AnimatePresence>
          {isSearchExpanded && (
            <motion.div 
              className="absolute top-0 left-0 w-full h-16 bg-black/90 backdrop-blur-md px-4 flex items-center z-40"
              initial={{ y: -100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -100, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              ref={searchRef}
            >
              <div className="relative w-full">
                <input
                  type="text"
                  className="bg-white/20 text-white px-4 py-2 rounded-full w-full focus:outline-none 
                    focus:ring-2 focus:ring-[#FA8072] placeholder-white/70"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button
                  onClick={toggleSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white"
                >
                  <X size={20} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            className="md:hidden fixed top-0 left-0 w-full h-screen bg-black/95 backdrop-blur-sm pt-20 px-6 flex flex-col z-40"
            initial="closed"
            animate="open"
            exit="closed"
            variants={mobileMenuVariants}
          >
            <div className="overflow-y-auto flex-1 pb-20">
              {navLinks.map((link) => (
                <motion.div
                  key={link.id}
                  onClick={(e) => handleScrollToSection(e, `#${link.id}`)}
                  className="text-2xl font-medium py-4 border-b border-white/10"
                  variants={mobileLinkVariants}
                >
                  {link.label}
                </motion.div>
              ))}
              
              {/* Mobile Profile Options */}
              {isAuthenticated && (
                <>
                  <motion.div 
                    className="text-xl font-medium py-4 border-b border-white/10"
                    variants={mobileLinkVariants}
                  >
                    <Link 
                      to="/EditProfile" 
                      className="block"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Profile
                    </Link>
                  </motion.div>
                  <motion.div 
                    className="text-xl font-medium py-4 border-b border-white/10"
                    variants={mobileLinkVariants}
                  >
                    <Link 
                      to="/settings" 
                      className="block"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Settings
                    </Link>
                  </motion.div>
                </>
              )}
            </div>

            <motion.div
              className="mt-auto py-6"
              variants={mobileLinkVariants}
            >
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="w-full py-3 bg-[#FA8072] rounded-lg text-white font-medium"
                >
                  Logout
                </button>
              ) : (
                <Link 
                  to="/login" 
                  className="block w-full py-3 bg-[#FA8072] rounded-lg text-white text-center font-medium"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default NavbarV1;