import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaceFrownIcon, ArrowLeftIcon, HomeIcon } from '@heroicons/react/24/outline';

const PageNotFound = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex flex-col items-center justify-center p-6 text-center text-white">
      {/* Animated background elements */}
      <motion.div 
        className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full bg-[#FA8072]/20 blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      <motion.div 
        className="absolute bottom-1/3 right-1/4 w-40 h-40 rounded-full bg-[#00D4FF]/20 blur-3xl"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2]
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2
        }}
      />

      {/* Main content */}
      <motion.div
        className="relative z-10 max-w-2xl w-full bg-white/5 backdrop-blur-md rounded-3xl p-8 md:p-12 border border-white/10 shadow-2xl"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 100, damping: 10 }}
      >
        {/* Error icon */}
        <motion.div
          className="mx-auto mb-8 p-6 bg-gradient-to-br from-[#FA8072] to-[#FF6347] rounded-full w-24 h-24 flex items-center justify-center shadow-lg"
          animate={{
            rotate: [0, 10, -10, 0],
            y: [0, -10, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            repeatType: 'reverse'
          }}
        >
          <FaceFrownIcon className="w-12 h-12 text-white" />
        </motion.div>

        {/* Error text */}
        <motion.h1 
          className="text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-[#FA8072] to-[#FA8072]"
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.2 }}
        >
          404 - Page Not Found
        </motion.h1>
        
        <motion.p 
          className="text-xl text-gray-300 mb-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Oops! The page you're looking for doesn't exist or has been moved.
        </motion.p>

        {/* Action buttons */}
        <motion.div 
          className="flex flex-col sm:flex-row justify-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Link 
            to="/" 
            className="flex items-center justify-center px-6 py-3 bg-[#FA8072] hover:bg-[#E57366] text-white font-medium rounded-lg transition-colors duration-300 shadow-md hover:shadow-lg"
          >
            <HomeIcon className="w-5 h-5 mr-2" />
            Return Home
          </Link>
          
          <button 
            onClick={() => window.history.back()} 
            className="flex items-center justify-center px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium rounded-lg transition-colors duration-300"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Go Back
          </button>
        </motion.div>

        {/* Additional help */}
        <motion.p 
          className="mt-10 text-gray-400 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          Need help? <a href="mailto:support@themenufy.com" className="text-[#FA8072] hover:underline">Contact our support team</a>
        </motion.p>
      </motion.div>

      {/* Decorative elements */}
      <div className="absolute bottom-10 left-0 right-0 text-center text-gray-500 text-sm">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          TheMenuFy © {new Date().getFullYear()}
        </motion.p>
      </div>
    </div>
  );
};

export default PageNotFound;