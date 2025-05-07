import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/button";
import Footer from "../components/footer";
import GoogleAuthButton from "../components/GoogleAuthButton";
import FacebookAuthButton from "../components/FacebookAuthButton";
import { motion } from "framer-motion";
import { FaUser, FaLock, FaShieldAlt, FaEnvelope } from "react-icons/fa";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [show2FA, setShow2FA] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.3 }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100 }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    
    try {
      const response = await fetch("http://localhost:5000/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, token: token || undefined }),
      });
      const data = await response.json();
      
      if (response.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);
        
        // Animate success before navigation
        await new Promise(resolve => setTimeout(resolve, 500));
        navigate("/landingpage");
      } else if (data.message === "2FA code required") {
        setShow2FA(true);
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      setError("Server error, please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-10">
        <img 
          src="/login1.jpg" 
          alt="Background" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
      </div>
      
      {/* Floating bubbles animation */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white/10"
          style={{
            width: Math.random() * 100 + 50,
            height: Math.random() * 100 + 50,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -100],
            x: [0, Math.random() * 100 - 50],
            opacity: [0.1, 0.5, 0],
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}

      <motion.div 
        className="w-full max-w-sm sm:max-w-md bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div 
          className="flex flex-col items-center mb-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.img 
            src="/logo.png" 
            alt="Logo" 
            className="w-20 h-20 mb-2" 
            variants={itemVariants}
            whileHover={{ scale: 1.1 }}
          />
          <motion.h1 
            className="text-3xl font-bold text-white mb-2"
            variants={itemVariants}
          >
            Welcome Back
          </motion.h1>
          <motion.p 
            className="text-white/80 text-sm"
            variants={itemVariants}
          >
            Sign in to continue to your account
          </motion.p>
        </motion.div>

        {error && (
          <motion.div 
            className="bg-red-500/20 border border-red-500 text-red-100 px-4 py-3 rounded mb-4 text-sm"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <motion.div variants={itemVariants}>
            <label className="block text-white text-sm mb-2 flex items-center">
              <FaEnvelope className="mr-2" /> Email
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 pl-10 rounded-lg bg-white/10 text-white border border-white/20 placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-salmon-500 focus:border-transparent transition-all"
                placeholder="Enter your email"
                required
              />
              <FaUser className="absolute left-3 top-3.5 text-white/50" />
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <label className="block text-white text-sm mb-2 flex items-center">
              <FaLock className="mr-2" /> Password
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pl-10 rounded-lg bg-white/10 text-white border border-white/20 placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-salmon-500 focus:border-transparent transition-all"
                placeholder="Enter your password"
                required
              />
              <FaLock className="absolute left-3 top-3.5 text-white/50" />
            </div>
          </motion.div>

          {show2FA && (
            <motion.div 
              variants={itemVariants}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
            >
              <label className="block text-white text-sm mb-2 flex items-center">
                <FaShieldAlt className="mr-2" /> 2FA Code
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full px-4 py-3 pl-10 rounded-lg bg-white/10 text-white border border-white/20 placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-salmon-500 focus:border-transparent transition-all"
                  placeholder="Enter your 2FA code"
                  required
                />
                <FaShieldAlt className="absolute left-3 top-3.5 text-white/50" />
              </div>
            </motion.div>
          )}

          <motion.div 
            className="flex justify-between text-sm text-white/80"
            variants={itemVariants}
          >
            <label className="flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="mr-2 rounded bg-white/10 border-white/20 focus:ring-salmon-500" 
              /> 
              Remember me
            </label>
            <a 
              href="/ResetPasswordEmail" 
              className="text-salmon-300 hover:text-salmon-200 transition-colors"
            >
              Forgot password?
            </a>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Button
              style={{ backgroundColor: '#FA8072' }}
              className="w-full text-white font-semibold py-3 rounded-lg hover:bg-salmon-600 transition-all transform hover:scale-[1.01] active:scale-[0.99] shadow-lg hover:shadow-salmon-500/20 flex items-center justify-center"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </>
              ) : "Sign in"}
            </Button>
          </motion.div>
        </form>

        <motion.div 
          className="my-6 flex items-center"
          variants={itemVariants}
        >
          <div className="flex-grow h-px bg-white/20"></div>
          <span className="text-white/60 text-sm px-3">or continue with</span>
          <div className="flex-grow h-px bg-white/20"></div>
        </motion.div>

        <motion.div 
          className="flex justify-center space-x-4"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} whileHover={{ y: -2 }}>
            <GoogleAuthButton />
          </motion.div>
          <motion.div variants={itemVariants} whileHover={{ y: -2 }}>
            <FacebookAuthButton />
          </motion.div>
        </motion.div>

        <motion.div 
          className="text-center mt-6 text-white/80 text-sm"
          variants={itemVariants}
        >
          Don't have an account?{' '}
          <a 
            href="/register" 
            className="text-salmon-300 hover:text-salmon-200 font-medium transition-colors"
          >
            Create one
          </a>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default Login;