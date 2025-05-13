import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import Button from "../components/button";
import GoogleAuthButton from "../components/GoogleAuthButton";
import FacebookAuthButton from "../components/FacebookAuthButton";

function Register() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    termsAccepted: false,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const nameParts = formData.fullName.trim().split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "Unknown";

    if (!firstName || lastName === "Unknown") {
      setError("Please enter both first and last name.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!formData.termsAccepted) {
      setError("You must accept the terms and conditions.");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/users/register", {
        firstName,
        lastName,
        email: formData.email,
        password: formData.password,
      });

      setSuccess("Account created successfully!");
      localStorage.setItem("token", res.data.token);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
      console.log(err)
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Background Image */}
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-10">
        <img
          src="/login1.jpg"
          alt="Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
      </div>

      {/* Main Content */}
      <main className="relative flex-grow flex items-center justify-center pt-12 pb-8 px-2 sm:px-4 lg:px-6">
        <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-white/20 backdrop-blur-md shadow-xl flex flex-col gap-4">
          <div className="flex flex-col items-center space-y-4">
            <h1 className="text-2xl font-semibold text-white pt-2 mb-3">
              Create an Account
            </h1>

            {/* Display Error and Success Messages */}
            {error && (
              <p className="text-red-500 text-center w-full text-sm">{error}</p>
            )}
            {success && (
              <p className="text-green-500 text-center w-full text-sm">
                {success}
              </p>
            )}

            {/* Register Form */}
            <form className="w-full space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-4">
                {/* Full Name Input */}
                <div>
                  <label className="block text-white text-sm font-medium mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white/10 border border-gray-300/30 rounded-lg focus:ring-red-400 focus:border-red-400 text-white placeholder-gray-100 text-sm"
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                {/* Email Input */}
                <div>
                  <label className="block text-white text-sm font-medium mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white/10 border border-gray-300/30 rounded-lg focus:ring-red-400 focus:border-red-400 text-white placeholder-gray-100 text-sm"
                    placeholder="Enter your email"
                    required
                  />
                </div>

                {/* Password Input */}
                <div>
                  <label className="block text-white text-sm font-medium mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white/10 border border-gray-300/30 rounded-lg focus:ring-red-400 focus:border-red-400 text-white placeholder-gray-100 text-sm"
                    placeholder="Create your password"
                    required
                  />
                </div>

                {/* Confirm Password Input */}
                <div>
                  <label className="block text-white text-sm font-medium mb-2">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-white/10 border border-gray-300/30 rounded-lg focus:ring-red-400 focus:border-red-400 text-white placeholder-gray-100 text-sm"
                    placeholder="Confirm your password"
                    required
                  />
                </div>

                {/* Checkbox Terms */}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center">
                    <input
                      id="terms"
                      type="checkbox"
                      name="termsAccepted"
                      className="h-4 w-4 text-red-400"
                      checked={formData.termsAccepted}
                      onChange={handleChange}
                    />
                    <label htmlFor="terms" className="ml-2 text-sm text-white">
                      I agree to the{" "}
                      <a
                        href="#"
                        className="text-red-400 hover:text-red-500"
                      >
                        Terms and Conditions
                      </a>
                    </label>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                className="w-full text-white font-semibold py-2 rounded-lg hover:bg-customSalmon/80 transition"
                type="submit"
              >
                Create Account
              </Button>
            </form>

            {/* Google and Facebook Auth */}
            <div className="text-center text-white text-sm">
              <p className="mb-2">Or sign up using</p>
              <div className="flex justify-center">
                <GoogleAuthButton className="w-10 h-10 p-2 bg-white rounded-full shadow-lg mx-1" />
                <FacebookAuthButton className="w-10 h-10 p-2 bg-white rounded-full shadow-lg mx-1" />
              </div>
            </div>
          </div>

          {/* Login Link */}
          <div className="text-center">
            <span className="text-white text-sm">
              Already have an account?{" "}
            </span>
            <a
              href="/login"
              className="text-red-400 hover:text-red-500 font-medium text-sm"
            >
              Sign in
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Register;
