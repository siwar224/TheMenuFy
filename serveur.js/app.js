require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const cors = require("cors");
<<<<<<< Updated upstream
=======
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerFile = require("./swagger-output.json");
>>>>>>> Stashed changes

// Routes imports
const recommendationsRoutes = require("./routes/recommendations.routes");
const reviewRoute = require("./routes/YasmineReviewRoute");
const calorieRoutes = require("./routes/calorieRoutes");
const userRoutes = require("./routes/userRoutes");
<<<<<<< Updated upstream
=======
const suggestionRoutes = require("./routes/suggestions");
const ingredientRoutes = require("./routes/ingredientRoutes");
const mealKitRoutes = require("./routes/mealKitRoutes");
const personalizedMealRoutes = require("./routes/personalizedMealRoutes");
const reviews = require("./routes/reviews");
const eventTypeRoutes = require("./routes/eventTypeRoutes");
const healthProfileRoutes = require("./routes/healthProfileRoutes");
const uploadRoutes = require("./routes/upload");
const dishRoutes = require("./routes/dishRoutes");
const orderRoutes = require("./routes/orderRoutes");
>>>>>>> Stashed changes


// Initialize app
const app = express();

// Middlewares
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: "GET,POST,PUT,DELETE",
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || "your_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// Passport initialization
app.use(passport.initialize());
app.use(passport.session());

// Passport Google Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.BACKEND_URL}/auth/google/callback`,
    },
    (accessToken, refreshToken, profile, done) => {
      return done(null, profile);
    }
  )
);

// Passport serialization
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

<<<<<<< Updated upstream
// Routes
app.use("/api/users", userRoutes);
app.use("/api/upload", require("./routes/upload"));

// Google Auth Routes
app.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));
=======
// Database connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connecté"))
  .catch((err) => console.error("❌ Erreur MongoDB :", err));

// API Routes
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));
app.use("/api/users", userRoutes);
app.use("/api/mealkits", mealKitRoutes);
app.use("/api/reviews", reviews);
app.use("/api/upload", uploadRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/personalized-meals", personalizedMealRoutes);
app.use("/api/suggestions", suggestionRoutes);
app.use("/api/recommendations", recommendationsRoutes);
app.use("/api/review", reviewRoute);
app.use("/api/event-types", eventTypeRoutes);
app.use("/api/health-profiles", healthProfileRoutes);
app.use("/api/calories", calorieRoutes);
app.use("/api/dishes", dishRoutes); 
app.use("/api/orders", orderRoutes);
 
// Auth Routes
app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);
>>>>>>> Stashed changes

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    successRedirect: process.env.FRONTEND_URL || "http://localhost:5173",
    failureRedirect: "/auth/fail",
  })
);

app.get("/auth/user", (req, res) => {
  res.json(req.user || null);
});

app.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ message: "Logout failed" });
    }
    res.redirect(process.env.FRONTEND_URL || "http://localhost:5173");
  });
});


// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something broke!" });
});

// Server startup
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur en écoute sur le port ${PORT}`);
  console.log(`📚 Swagger disponible sur http://localhost:${PORT}/api-docs`);
});