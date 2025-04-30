import React from "react";
import { Link } from "react-router-dom";
import { FaFacebook, FaTwitter, FaInstagram } from "react-icons/fa"; 

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-transparent text-white p-20 relative ">
      <div className="container mx-auto px-4 absolute inset-x-0 bottom-0">
        <div className="flex flex-col items-center space-y-4">
          <p className="text-sm text-white">© {currentYear} TheMenuFy. All rights reserved.</p>
          
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link to="/aboutus" className="text-white hover:text-yellow-500 transition">
              About Us
            </Link>
            <Link to="/services" className="text-white hover:text-yellow-500 transition">
              Services
            </Link>
            <Link to="/contact" className="text-white hover:text-yellow-500 transition">
              Contact
            </Link>
            <Link to="/privacy-policy" className="text-white hover:text-yellow-500 transition">
              Privacy Policy
            </Link>
            <Link to="/terms-of-service" className="text-white hover:text-yellow-500 transition">
              Terms of Service
            </Link>
          </div>
          
          <div className="flex justify-center space-x-6">
            <Link to="#" className="text-white hover:text-yellow-500 transition">
              <FaFacebook size={24} />
            </Link>
            <Link to="#" className="text-white hover:text-yellow-500 transition">
              <FaInstagram size={24} />
            </Link>
            <Link to="#" className="text-white hover:text-yellow-500 transition">
              <FaTwitter size={24} />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;