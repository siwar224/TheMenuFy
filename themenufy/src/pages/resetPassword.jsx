import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaLock, FaArrowLeft } from "react-icons/fa";
import Button from "../components/button";
import Footer from "../components/footer";
import BlurContainer from "../components/blurContainer";
import { motion } from "framer-motion";

function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const email = localStorage.getItem("resetEmail");

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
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
    setSuccess("");
    setLoading(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    const token = new URLSearchParams(window.location.search).get("token");

    try {
      const response = await fetch("http://localhost:5000/api/users/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess("Your password has been reset successfully!");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setError(data.message || "Reset failed");
      }
    } catch (err) {
      setError("Server error, please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-10">
        <img 
          src="/bg.jpg" 
          alt="Background" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
      </div>

      {/* Floating Bubbles Animation */}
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

      {/* Back Button */}
      <motion.button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 flex items-center text-salmon-300 hover:text-salmon-200 transition-colors"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        <FaArrowLeft className="mr-2" />
        Back
      </motion.button>

      <motion.main 
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <BlurContainer className="p-8 sm:p-10 rounded-2xl border border-white/20 shadow-xl">
          <motion.div 
            className="flex flex-col items-center space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants}>
              <h1 className="text-3xl font-bold text-white text-center">
                Create New Password
              </h1>
            </motion.div>

            <motion.p 
              className="text-white/80 text-center"
              variants={itemVariants}
            >
              Enter a new password for your account
            </motion.p>

            {/* Messages */}
            <motion.div className="w-full" variants={itemVariants}>
              {error && (
                <motion.div 
                  className="bg-red-500/20 border border-red-500 text-red-100 px-4 py-3 rounded mb-4 text-sm"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {error}
                </motion.div>
              )}
              {success && (
                <motion.div 
                  className="bg-green-500/20 border border-green-500 text-green-100 px-4 py-3 rounded mb-4 text-sm"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {success}
                </motion.div>
              )}
            </motion.div>

            {/* Form */}
            <motion.form 
              className="w-full space-y-6"
              onSubmit={handleSubmit}
              variants={containerVariants}
            >
              <motion.div variants={itemVariants}>
                <label className="block text-white text-sm font-medium mb-2">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 pl-4 pr-10 bg-white/10 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-salmon-500 focus:border-transparent transition-all"
                    placeholder="Enter new password"
                    required
                  />
                  <FaLock className="absolute right-3 top-3.5 text-white/50" />
                </div>
              </motion.div>

              <motion.div variants={itemVariants}>
                <label className="block text-white text-sm font-medium mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 pl-4 pr-10 bg-white/10 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-salmon-500 focus:border-transparent transition-all"
                    placeholder="Confirm new password"
                    required
                  />
                  <FaLock className="absolute right-3 top-3.5 text-white/50" />
                </div>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Button
                  style={{ backgroundColor: '#FA8072' }}
                  className="w-full text-white font-semibold py-3 rounded-lg hover:bg-salmon-600 transition-all transform hover:scale-[1.01] active:scale-[0.99] shadow-lg hover:shadow-salmon-500/20 flex items-center justify-center"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Resetting...
                    </>
                  ) : "Reset Password"}
                </Button>
              </motion.div>
            </motion.form>
          </motion.div>
        </BlurContainer>
      </motion.main>
    </div>
  );
}

export default ResetPassword;