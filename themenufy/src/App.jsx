import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Login from "./pages/login";
import Register from "./pages/register";
import ResetPasswordEmail from "./pages/resetPasswordEmail";
import ProfilePage from "./pages/profilePage";
import EditProfile from "./pages/editProfile";
import Healthyme from "./pages/Healthyme";
import Settings from "./pages/settingPage";
import NavbarV1 from "./components/navBarV1";
import NavbarV2 from "./components/navBarv2";
import Footer from "./components/footer";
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
import CaloriesResult from "./pages/CaloriesResult";

const App = () => {
  const location = useLocation(); // Get the current route

  return (
    <div className="relative min-h-screen flex flex-col bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: "url('/bg.jpg')",
        boxShadow: "inset 0 0 0 2000px rgba(0, 0, 0, 0.5)",
      }}
    >
      {/* Navbar visible sauf sur Login et Register */}
      {localStorage.getItem("token") ? <NavbarV2 /> : <NavbarV1 />}


      {/* Routes */}
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<CataloguePage />} />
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
        <Route path="/healthyme" element={<Healthyme />} />
       
  
  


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
        <Route path="/calories-result" element={<ProtectedRoute><CaloriesResult /></ProtectedRoute>} />
        <Route path="/calories-result"  element={
    <ProtectedRoute>
      <CaloriesResult />
    </ProtectedRoute>
  } 
/>

        {/* Admin/Superadmin Routes */}
        <Route path="/admin" element={<ProtectedRoute>{/* <AdminDashboard /> */}</ProtectedRoute>} />
      </Routes>
      {/* Footer */}
      <Footer />
    </div>

  );
};

export default App;
