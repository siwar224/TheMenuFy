require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const cors = require("cors");
const recommendationsRoutes = require('./routes/recommendations.routes');
const reviewRoute = require("./routes/YasmineReviewRoute");
const calorieRoutes = require('./routes/calorieRoutes');
const userRoutes = require("./routes/userRoutes");
const suggestionRoutes = require("./routes/suggestions");
const ingredientRoutes = require("./routes/ingredientRoutes");
const mealKitRoutes = require("./routes/mealKitRoutes");
const personalizedMealRoutes = require('./routes/personalizedMealRoutes');
const reviews = require("./routes/reviews");
const eventTypeRoutes = require("./routes/eventTypeRoutes"); // adapte le chemin
const cartRoutes = require('./routes/cartRoutes');
const healthProfileRoutes = require('./routes/healthProfileRoutes');
const http = require("http");
const { Server } = require("socket.io");
const app = express();

// CORS Configuration
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // React frontend
    methods: ["GET", "POST"]
  }
});
io.on("connection", (socket) => {
  console.log("✅ New client connected:", socket.id);

  socket.on("sendMessage", (message) => {
    console.log("📨 Message received:", message);
    io.emit("receiveMessage", message); // broadcast to all
  });

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});
// Express Middleware
app.use(express.json());

// Express Session (for Passport)
app.use(
  session({
    secret: "your_secret_key", // change to a strong secret in prod
    resave: false,
    saveUninitialized: false,
  })
);

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error(err));

// Passport Config
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:5000/auth/google/callback",
    },
    (accessToken, refreshToken, profile, done) => {
      // TODO: Store or find user in MongoDB
      return done(null, profile);
    }
  )
);

// Session handling
passport.serializeUser((user, done) => {
  done(null, user);
});
passport.deserializeUser((user, done) => {
  done(null, user);
});

// Routes
app.use("/api/mealkits", mealKitRoutes);
app.use("/api/reviews", reviews);
app.use("/api/users", userRoutes);
app.use("/api/upload", require("./routes/upload"));
app.use('/api/ingredients', ingredientRoutes);
app.use('/api/personalized-meals', personalizedMealRoutes);
app.use("/api/suggestions", suggestionRoutes);
app.use('/api/recommendations', recommendationsRoutes);
app.use("/api/review", reviewRoute);
app.use("/api/event-types", eventTypeRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/health-profiles', healthProfileRoutes);
// Google Auth Routes
app.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    successRedirect: "http://localhost:5173", // your frontend
    failureRedirect: "/auth/fail",
  })
);

app.get("/auth/user", (req, res) => {
  res.send(req.user || null);
});

app.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) console.error(err);
    res.redirect("http://localhost:5173");
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
