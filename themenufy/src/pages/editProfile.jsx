import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail, Lock, Edit3, ChevronRight, X } from "lucide-react";
import { Link } from "react-router-dom";
import BlurContainer from "../components/blurContainer";
import Button from "../components/button";
import Footer from "../components/footer";

const EditProfile = () => {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [userId, setUserId] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [isScanning, setIsScanning] = useState(true);
  const [verificationCode, setVerificationCode] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalCompleted, setIsModalCompleted] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/users/profile", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setFormData({
            firstName: data.firstName || "",
            lastName: data.lastName || "",
            email: data.email || "",
            password: "",
          });
          setTwoFactorEnabled(data.twoFactorEnabled);
          setUserId(data._id);
        } else {
          setError("Failed to fetch user data.");
        }
      } catch (err) {
        setError("Server error, please try again later.");
      }
    };
    fetchUserData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const setup2FA = async () => {
    const response = await fetch("http://localhost:5000/api/users/setup-2fa", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    const data = await response.json();
    if (data.qrCodeDataUrl) {
      setQrCode(data.qrCodeDataUrl);
      setShowModal(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (showModal && !isModalCompleted) {
      setError("Please complete 2FA setup before submitting.");
      return;
    }

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    if (!formData.firstName || !formData.lastName || !formData.email) {
      setError("All fields are required!");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/users/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password || undefined,
        }),
      });

      if (response.ok) {
        navigate("/profilePage");
      } else {
        setError("Update failed. Try again.");
      }
    } catch (err) {
      setError("Server error, please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete your account? This action cannot be undone."
      )
    ) {
      try {
        const response = await fetch("http://localhost:5000/api/users/profile", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (response.ok) {
          localStorage.removeItem("token");
          navigate("/Register");
        } else {
          setError("Failed to delete account.");
        }
      } catch (err) {
        setError("Server error, please try again later.");
      }
    }
  };

  const handleToggle2FA = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/users/toggle-2fa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          userId: userId,
          enabled: !twoFactorEnabled,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setTwoFactorEnabled(data.twoFactorEnabled);

        if (data.twoFactorEnabled) {
          setup2FA();
        }
      }
    } catch (error) {
      console.error("Failed to update 2FA settings", error);
    }
  };

  const handleNext = () => {
    setIsScanning(false);
  };

  const handleVerify = async () => {
    if (!verificationCode) {
      setError("Please enter the verification code.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/users/verify-2fa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ verificationCode }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsModalCompleted(true);
        setShowModal(false);
        setTwoFactorEnabled(true);
      } else {
        setError("Verification failed. Please try again.");
      }
    } catch (err) {
      setError("Verification failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Navigation - Hidden on mobile */}
            <div className="hidden md:block w-64 flex-shrink-0">
              <div className="bg-transparent backdrop-blur-lg rounded-xl p-6 sticky top-8">
                <h2 className="text-xl font-bold mb-6 flex items-center">
                  <Edit3 className="mr-2" size={20} />
                  Account Settings
                </h2>
                <nav>
                  <ul className="space-y-2">
                    <li>
                      <button
                        onClick={() => setActiveTab("profile")}
                        className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${activeTab === "profile" ? "bg-yellow-500/20 text-yellow-500" : "hover:bg-gray-700/50"}`}
                      >
                        <span className="flex items-center">
                          <User className="mr-2" size={16} />
                          Profile
                        </span>
                        <ChevronRight size={16} />
                      </button>
                    </li>
                    <li>
                      <button
                        onClick={() => setActiveTab("security")}
                        className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${activeTab === "security" ? "bg-yellow-500/20 text-yellow-500" : "hover:bg-gray-700/50"}`}
                      >
                        <span className="flex items-center">
                          <Lock className="mr-2" size={16} />
                          Security
                        </span>
                        <ChevronRight size={16} />
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1">
              <div className="bg-transparent backdrop-blur-lg rounded-xl p-6 md:p-8">
                {/* Mobile Navigation - Only visible on mobile */}
                <div className="md:hidden mb-6">
                  <div className="flex space-x-2 overflow-x-auto pb-2">
                    <button
                      onClick={() => setActiveTab("profile")}
                      className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${activeTab === "profile" ? "bg-yellow-500 text-white" : "bg-gray-700 text-gray-300"}`}
                    >
                      Profile
                    </button>
                    <button
                      onClick={() => setActiveTab("security")}
                      className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${activeTab === "security" ? "bg-yellow-500 text-white" : "bg-gray-700 text-gray-300"}`}
                    >
                      Security
                    </button>
                  </div>
                </div>

                <h1 className="text-2xl font-bold mb-6">
                  {activeTab === "profile" ? "Edit Profile" : "Security Settings"}
                </h1>

                {error && (
                  <div className="mb-6 p-4 bg-red-500/10 border border-red-500 rounded-lg text-red-500">
                    {error}
                  </div>
                )}

                {activeTab === "profile" ? (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex flex-col space-y-1">
                        <label className="text-sm text-gray-400">First Name</label>
                        <div className="flex items-center space-x-3 bg-gray-700/50 p-3 rounded-lg focus-within:ring-2 focus-within:ring-yellow-500/50">
                          <User className="text-yellow-500" size={18} />
                          <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            className="bg-transparent text-white focus:outline-none w-full placeholder-gray-500"
                            placeholder="Enter your first name"
                            required
                          />
                        </div>
                      </div>

                      <div className="flex flex-col space-y-1">
                        <label className="text-sm text-gray-400">Last Name</label>
                        <div className="flex items-center space-x-3 bg-gray-700/50 p-3 rounded-lg focus-within:ring-2 focus-within:ring-yellow-500/50">
                          <User className="text-yellow-500" size={18} />
                          <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            className="bg-transparent text-white focus:outline-none w-full placeholder-gray-500"
                            placeholder="Enter your last name"
                            required
                          />
                        </div>
                      </div>

                      <div className="flex flex-col space-y-1">
                        <label className="text-sm text-gray-400">Email</label>
                        <div className="flex items-center space-x-3 bg-gray-700/50 p-3 rounded-lg focus-within:ring-2 focus-within:ring-yellow-500/50">
                          <Mail className="text-yellow-500" size={18} />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="bg-transparent text-white focus:outline-none w-full placeholder-gray-500"
                            placeholder="Enter your email"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4">
                      <Button
                        type="submit"
                        className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Saving...
                          </>
                        ) : (
                          "Save Changes"
                        )}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6">
                    <div className="flex flex-col space-y-1">
                      <label className="text-sm text-gray-400">Password</label>
                      <div className="flex items-center space-x-3 bg-gray-700/50 p-3 rounded-lg focus-within:ring-2 focus-within:ring-yellow-500/50">
                        <Lock className="text-yellow-500" size={18} />
                        <input
                          type="password"
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          className="bg-transparent text-white focus:outline-none w-full placeholder-gray-500"
                          placeholder="Enter new password"
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Leave blank to keep current password
                      </p>
                    </div>

                    <div className="bg-gray-700/30 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">Two-Factor Authentication</h3>
                          <p className="text-sm text-gray-400 mt-1">
                            {twoFactorEnabled
                              ? "2FA is currently enabled"
                              : "Add an extra layer of security"}
                          </p>
                        </div>
                        <button
                          onClick={handleToggle2FA}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-800 ${
                            twoFactorEnabled ? "bg-yellow-500" : "bg-gray-600"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              twoFactorEnabled ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>
                      {twoFactorEnabled && (
                        <button
                          onClick={setup2FA}
                          className="mt-3 text-sm text-yellow-500 hover:text-yellow-400 flex items-center"
                        >
                          <Edit3 className="mr-1" size={14} />
                          Update 2FA settings
                        </button>
                      )}
                    </div>

                    <div className="pt-4 space-y-4">
                      <Button
                        onClick={handleSubmit}
                        className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300"
                        disabled={isSubmitting}
                      >
                        Update Security Settings
                      </Button>
                      <Button
                        onClick={handleDelete}
                        type="button"
                        className="w-full bg-transparent hover:bg-red-500/10 text-red-500 hover:text-red-400 border border-red-500/50 font-semibold py-3 px-6 rounded-lg transition-all duration-300"
                      >
                        Delete Account
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2FA Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-gray-800 rounded-xl max-w-md w-full overflow-hidden border border-gray-700">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">
                  {isScanning ? "Set Up Two-Factor Authentication" : "Verify Code"}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              {isScanning ? (
                <div className="space-y-6">
                  <div className="text-center">
                    <p className="text-gray-400 mb-4">
                      Scan this QR code with your authenticator app
                    </p>
                    <div className="bg-white p-4 rounded-lg inline-block">
                      <img
                        src={qrCode}
                        alt="QR Code"
                        className="w-48 h-48 mx-auto"
                      />
                    </div>
                  </div>
                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <h4 className="font-medium text-sm mb-2">Can't scan the QR code?</h4>
                    <p className="text-gray-400 text-sm">
                      Enter this code manually in your authenticator app:{" "}
                      <span className="font-mono bg-gray-600/50 px-2 py-1 rounded">
                        {userId}
                      </span>
                    </p>
                  </div>
                  <Button
                    onClick={handleNext}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-lg"
                  >
                    Continue
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <p className="text-gray-400 mb-4">
                      Enter the 6-digit code from your authenticator app
                    </p>
                    <input
                      type="text"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder="123456"
                      maxLength={6}
                    />
                  </div>
                  <div className="flex space-x-3">
                    <Button
                      onClick={() => setIsScanning(true)}
                      className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={handleVerify}
                      className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-lg"
                    >
                      Verify
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditProfile;