import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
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
const App = () => {
  const location = useLocation(); // Get the current route
  // Pages where we don't want to show the footer
  const noFooterPages = ["/login", "/register", "/reset", "/resetPasswordEmail"];
  const showFooter = !noFooterPages.includes(location.pathname);
  return (
    <main className="flex-grow flex flex-col">
      {/* Navbar visible sauf sur Login et Register */}
      {localStorage.getItem("token") ? <NavbarV2 /> : <NavbarV1 />}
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
        <Route path="/result" element={<CaloriesResult />} />

        <Route path="/aboutus" element={<AboutUs />} />
        <Route path="/cartpage" element={<CartPage />} />


        {/* Protected Routes - Only accessible when logged in */}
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
        <Route path="/calories-result" element={<ProtectedRoute><CaloriesResult /></ProtectedRoute>} />

        {/* Admin/Superadmin Routes */}
        <Route path="/admin" element={<ProtectedRoute>{/* <AdminDashboard /> */}</ProtectedRoute>} />
      </Routes>
      {/* Footer */}

    </main>
  );
};

export default App;
