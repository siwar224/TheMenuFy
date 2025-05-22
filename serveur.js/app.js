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
const mealrecommendations = require('./routes/mealrecommendations');

const userRoutes = require("./routes/userRoutes");
const suggestionRoutes = require("./routes/suggestions");
const ingredientRoutes = require("./routes/ingredientRoutes");
const mealKitRoutes = require("./routes/mealKitRoutes");
const personalizedMealRoutes = require('./routes/personalizedMealRoutes');
const reviews = require("./routes/reviews");
const dishRoutes = require("./routes/dishRoutes");
const orderRoutes = require("./routes/orderRoutes");
const eventTypeRoutes = require("./routes/eventTypeRoutes"); // adapte le chemin
const cartRoutes = require('./routes/cartRoutes');
const eventRoutes = require('./routes/eventRoutes');
const eventDishRoutes =require('./routes/eventDishRoutes.js');

const healthProfileRoutes = require('./routes/healthProfileRoutes');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const chatbotRoutes = require('./routes/recipeChatbotroutes');
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerFile = require("./swagger-output.json");
const app = express();

// CORS Configuration
app.use(
  cors({
    origin: "http://localhost:5173", // ✅ Replace with your frontend URL
    methods: "GET,POST,PUT,DELETE",
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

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
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));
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
app.use("/api/dishes", dishRoutes); 
app.use("/api/orders", orderRoutes);
app.use('/api/eventRoutes', eventRoutes);
app.use('/api/event-dishes', eventDishRoutes);
app.use('/api/mealrecommendations', mealrecommendations);

app.use('/api/chatbot', chatbotRoutes);


app.use('/api/health', healthProfileRoutes);
app.use('/api/calculate', calorieRoutes);
// Google Auth Routes
app.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    successRedirect: "http://localhost:5173", // your frontend
    failureRedirect: "/auth/fail",
  })
);

// 7. Routes Stripe (Paiement simple)
const nodemailer = require('nodemailer');

app.post('/api/payment', async (req, res) => {
  try {
    const { paymentMethodId, amount, email, customerDetails } = req.body;

    if (!amount || isNaN(amount) || amount < 100) {
      return res.status(400).json({ error: 'Montant invalide' });
    }

    // Fonction pour générer un numéro de commande unique
    const generateOrderNumber = () => {
      const prefix = 'CMD';
      const datePart = new Date().toISOString().replace(/[^0-9]/g, '').slice(2, 10);
      const randomPart = Math.floor(1000 + Math.random() * 9000);
      return `${prefix}-${datePart}-${randomPart}`;
    };

    const orderNumber = generateOrderNumber();

    // Création du paiement Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: 'eur',
      payment_method: paymentMethodId,
      confirm: true,
      return_url: `${req.headers.origin}/confirmation`,
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never'
      },
      metadata: {
        order_number: orderNumber,
        customer_email: email,
        integration_check: 'accept_a_payment'
      },
      description: `Commande ${orderNumber}`
    });

    // Gestion des actions requises
    if (paymentIntent.status === 'requires_action') {
      return res.json({
        requires_action: true,
        client_secret: paymentIntent.client_secret,
        orderNumber: orderNumber
      });
    }

    // Paiement réussi
    if (paymentIntent.status === 'succeeded') {
      // Envoi de l'email de confirmation
      if (email) {
        try {
          const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
              user: process.env.EMAIL_USER,
              pass: process.env.EMAIL_PASS
            }
          });

          const mailOptions = {
            from: `"TheMenuFy" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `Confirmation de commande #${orderNumber}`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e1e1; border-radius: 8px; overflow: hidden;">
                <div style="background-color: #fa8072; padding: 20px; text-align: center; color: white;">
                  <h1 style="margin: 0;">TheMenuFy</h1>
                  <p style="margin: 5px 0 0; opacity: 0.9;">Votre commande est confirmée</p>
                </div>
                
                <div style="padding: 25px;">
                  <div style="text-align: center; margin-bottom: 20px;">
                    <h2 style="color: #fa8072; margin-top: 0;">Merci pour votre commande !</h2>
                    <p style="color: #666;">Nous avons bien reçu votre paiement.</p>
                  </div>
                  
                  <div style="background: #f9f9f9; border-radius: 6px; padding: 15px; margin-bottom: 20px;">
                    <h3 style="margin-top: 0; color: #333; border-bottom: 1px solid #eee; padding-bottom: 10px;">Récapitulatif</h3>
                    <p><strong>Numéro de commande :</strong> ${orderNumber}</p>
                    <p><strong>Montant :</strong> ${(amount / 100).toFixed(2)} €</p>
                    <p><strong>Date :</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
                  </div>
                  
                  <p style="text-align: center; color: #444; font-size: 16px; margin: 30px 0;">
                    🎉 Votre kit repas est maintenant disponible !<br />
                    Préparez-vous à cuisiner et à savourer des moments délicieux.
                  </p>
          
                  <p style="text-align: center; color: #666;">
                    Vous pouvez retrouver les détails de votre commande et accéder à votre kit directement depuis votre espace personnel sur notre site.
                  </p>
                  
                  <p style="text-align: center; margin-top: 30px; color: #fa8072; font-weight: bold;">
                    Bon appétit et merci de faire confiance à TheMenuFy !
                  </p>
                </div>
                
                <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 12px; color: #888;">
                  <p style="margin: 0;">© ${new Date().getFullYear()} TheMenuFy. Tous droits réservés.</p>
                </div>
              </div>
            `
          };
          

          await transporter.sendMail(mailOptions);
        } catch (emailError) {
          console.error("Erreur lors de l'envoi de l'email:", emailError);
        }
      }

      return res.json({
        success: true,
        orderNumber: orderNumber,
        amountPaid: paymentIntent.amount / 100,
        currency: paymentIntent.currency,
        paymentId: paymentIntent.id
      });
    }

    // Statut inattendu
    return res.status(400).json({ 
      error: `Statut de paiement inattendu: ${paymentIntent.status}` 
    });

  } catch (err) {
    console.error('Erreur de paiement:', err);
    
    // Erreur spécifique Stripe
    if (err.type === 'StripeCardError') {
      return res.status(400).json({ 
        error: err.message || 'Erreur de carte de paiement' 
      });
    }
    
    // Erreur générale
    res.status(500).json({ 
      error: err.message || 'Une erreur est survenue lors du traitement du paiement' 
    });
  }
});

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
app.listen(PORT, () => {
  console.log(`🚀 Serveur en écoute sur le port ${PORT}`);
  console.log(`📚 Swagger disponible sur http://localhost:${PORT}/api-docs`);
});