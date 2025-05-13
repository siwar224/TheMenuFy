// middleware/authMiddleware.js - Fixed implementation
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Unified JWT authentication middleware
exports.protect = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token non fourni ou format invalide' });
    }
    
    // Extract token
    const token = authHeader.split(' ')[1];
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
<<<<<<< Updated upstream
    req.user = decoded;
    console.log("Decoded User:", req.user);  // Debugging line
=======
    
    // Add user info to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };
    
    // Optional: Fetch fresh user data (uncomment if needed)
    // const freshUser = await User.findById(decoded.id).select('-password');
    // if (!freshUser) {
    //   return res.status(401).json({ message: 'User no longer exists' });
    // }
    // req.user = freshUser;
    
    console.log("🔐 Authenticated user:", req.user);
>>>>>>> Stashed changes
    next();
  } catch (error) {
    console.error("🔒 Auth Error:", error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expiré' });
    }
    
    return res.status(401).json({ message: 'Token invalide' });
  }
};

// Role verification middleware
exports.verifyRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé: permissions insuffisantes' });
    }
    
    next();
  };
};

// Get current user helper (can be used as a route handler)
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    res.json(user);
  } catch (err) {
    console.error('Erreur lors de la récupération du profil:', err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
 