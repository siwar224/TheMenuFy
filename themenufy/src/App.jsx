import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { Toaster } from "react-hot-toast"; // Importez le Toaster
import Login from "./pages/login";
import Register from "./pages/register";
import ResetPasswordEmail from "./pages/resetPasswordEmail";
import ProfilePage from "./pages/profilePage";
import EditProfile from "./pages/editProfile";
import Settings from "./pages/settingPage";
import NavbarV1 from "./components/navBarV1";
import NavbarV2 from "./components/navBarv2";
import ProtectedRoute from "./components/ProtectedRoute";
import VerifyCode from "./pages/VerifyCode";
import Test from "./pages/test";
import ContactPage from "./pages/ContactPage";
import ServicesPage from "./pages/ServicesPage";
import AboutUs from "./pages/AboutUs";
import LandingPage from "./pages/LandingPage";
import ConnectWithFB from "./pages/connectwithfb";
import MenuPage from "./pages/MenuPage";
import CustomizePage from "./pages/CustomizePage";
import ManageMealKitsPage from "./pages/ManageMealKitsPage";
import CataloguePage from "./pages/CataloguePage ";
import RestaurantPage from "./pages/RestaurantPage";
import CartPage from "./pages/CartPage";
import ResetPassword from "./pages/resetPassword";
import ReviewsPage from "./pages/ReviewsPage";
import MealKitReviewsPage from "./pages/MealKitReviewsPage";
import MealKitsPage from "./pages/MealKitsPage";
import MealKitCreatePage from './pages/MealKitCreatePage';
import MealKitDetailsPage from "./pages/MealKitDetailsPage";
import RecommendedKitsPage from "./pages/RecommendedKitsPage";
import PersonalRecommendationsPage from "./pages/PersonalRecommendationsPage"
import SmartRecommendationsPage from "./pages/SmartRecommendationsPage"
import Recommendations from "./pages/RecommendationsPage";
import GlobalRecommendations from "./pages/GlobalRecommendationsPage";
import EventCustomization from "./pages/EventCustomization";
import UserOrders from "./pages/UserOrders";
import PageNotFound from "./pages/PageNotFound";
import HomePage from "./pages/HomePage";
import CaloriesResult from "./pages/CaloriesResult";
import Healthyme from "./pages/Healthyme";
import EventTest from "./pages/EventTest";
import CheckoutPage from './pages/CheckoutPage'; // Import ajouté
import ConfirmationPage from './pages/ConfirmationPage'; 
import Chatbot from './components/Chatbot'; 
import AjouterDish  from "./pages/AjouterDish";
import Panier  from "./pages/Panier";
import DishesPage  from "./pages/DishesPage";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import UserProfilePage from "./pages/UserProfilePage";
import HealthProfileForm from "./pages/HealthProfileForm";

const stripePromise = loadStripe("pk_test_51RN2UyQOBOPp3En8svtCwPQZmj00Uji50iSLEMaflctMuEidP3ibLJgiGCoP8MuNO5frkAVvJvGJC4ch47kw6rgg001KsBQqOP");

const App = () => {
  const location = useLocation();
  const noFooterPages = ["/login", "/register", "/reset", "/resetPasswordEmail"];
  const showFooter = !noFooterPages.includes(location.pathname);

  return (
    <CartProvider>
      {/* Ajoutez le Toaster ici avec une configuration de base */}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#4ECDC4',
              secondary: 'white',
            },
          },
          error: {
            style: {
              background: '#FF6B6B',
            },
          },
        }}
      />
      
      <main className="flex-grow flex flex-col">
        {/* Navbar visible sauf sur Login et Register */}
        {localStorage.getItem("token") ? <NavbarV2 /> : <NavbarV1 />}
        <Elements stripe={stripePromise}>

        {/* Routes */}
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/reset" element={<ResetPassword />} />
          <Route path="/resetPasswordEmail" element={<ResetPasswordEmail />} />
          <Route path="/landingpage" element={<LandingPage />} />
          <Route path="/MenuPage" element={<MenuPage />} />
          <Route path="/customize/:id" element={<CustomizePage />} />
          <Route path="/RestaurantPage" element={<RestaurantPage />} />
          <Route path="/CartPage" element={<CartPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/test" element={<Test />} />
          <Route path="/MealKitReviewsPage" element={<MealKitReviewsPage />} />
          <Route path="/kits-repas" element={<MealKitsPage />} />
          <Route path="/create-kits" element={<MealKitCreatePage />} />
          <Route path="/meal-kit/:id" element={<MealKitDetailsPage />} />
          <Route path="/RecommendedKitsPage" element={<RecommendedKitsPage />} />
          <Route path="/PersonalRecommendationsPage" element={<PersonalRecommendationsPage />} />
          <Route path="/SmartRecommendationsPage" element={<SmartRecommendationsPage />} />
          <Route path="/recommendations" element={<Recommendations />} />
          <Route path="/GlobalRecommendations" element={<GlobalRecommendations />} />
          <Route path="/eventcustomization" element={<EventCustomization />} />
          <Route path="/PageNotFound" element={<PageNotFound />} />
          <Route path="/healthyme" element={<Healthyme />} />
          <Route path="/aboutus" element={<AboutUs />} />
          <Route path="/cartpage" element={<CartPage />} />
          <Route path="/panier" element={<CartPage />} />
            <Route path="/AjouterDish" element={<AjouterDish />} />
  <Route path="/dishes" element={<DishesPage />} />
  <Route path="/panier1" element={<Panier />} />
        <Route path="/checkout" element={<CheckoutPage />} /> {/* Route ajoutée */}
        <Route path="/confirmation" element={<ConfirmationPage />} />
          {/* Protected Routes - Only accessible when logged in */}
          <Route path="/event" element={<ProtectedRoute><EventTest /></ProtectedRoute>} />
          <Route path="/chatbot" element={<ProtectedRoute><Chatbot /></ProtectedRoute>} />
  <Route path="/user/:id" element={<ProtectedRoute><UserProfilePage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/profilePage" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/editProfile" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/code" element={<ProtectedRoute><VerifyCode /></ProtectedRoute>} />
          <Route path="/contact" element={<ProtectedRoute><ContactPage /></ProtectedRoute>} />
          <Route path="/services" element={<ProtectedRoute><ServicesPage /></ProtectedRoute>} />
          <Route path="/aboutus" element={<ProtectedRoute><AboutUs /></ProtectedRoute>} />
          <Route path="/ManageMealKitsPage" element={<ProtectedRoute><ManageMealKitsPage /></ProtectedRoute>} />
          <Route path="/connectWithFB" element={<ProtectedRoute><ConnectWithFB /></ProtectedRoute>} />
          <Route path="/user-orders" element={<ProtectedRoute><UserOrders /></ProtectedRoute>} />
          <Route path="/result" element={<ProtectedRoute><CaloriesResult /></ProtectedRoute>} />
          <Route path="/mealrecom" element={<HealthProfileForm />} />

          {/* Admin/Superadmin Routes */}
          <Route path="/admin" element={<ProtectedRoute>{/* <AdminDashboard /> */}</ProtectedRoute>} />
        </Routes>
        </Elements>

      </main>

    </CartProvider>

  );
};

export default App;