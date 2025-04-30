import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, User, Calendar, Camera, Star } from "lucide-react";
import Button from "../components/button";
import Rating from "react-rating";

const UserProfile = () => {
  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    profilePic: "",
    coverPic: "",
    age: "",
    rating: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    rating: 0
  });
  
  const navigate = useNavigate();

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch("http://localhost:5000/api/users/profile", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Failed to fetch profile data");

      const data = await response.json();
      setUser(data);
      
      // Initialize form data with user data
      setFormData({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        email: data.email || "",
        password: "",
        rating: data.rating || 0
      });
      
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [navigate]);

  const handleImageChange = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
  
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type); // 'profile' or 'cover'
  
    const token = localStorage.getItem("token");
  
    try {
      const res = await fetch("http://localhost:5000/api/upload/image", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
  
      if (res.ok) {
        const data = await res.json();
        console.log(`${type} picture updated:`, data.url);
        fetchProfile(); // Refresh user data
      } else {
        const err = await res.json();
        console.error("Upload failed:", err.error);
      }
    } catch (error) {
      console.error("Error uploading image:", error.message);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRatingChange = (rating) => {
    setFormData({ ...formData, rating });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.firstName || !formData.lastName || !formData.email) {
      setError("All fields are required!");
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
          rating: formData.rating,
        }),
      });

      if (response.ok) {
        setIsEditing(false);
        fetchProfile(); // Refresh user data
      } else {
        setError("Update failed. Try again.");
      }
    } catch (err) {
      setError("Server error, please try again later.");
    }
  };

  if (loading) return <div className="loading-spinner">Loading...</div>;
  if (error) return <p className="text-center text-red-500">{error}</p>;

  // Profile view mode
  if (!isEditing) {
    return (
      <div className="user-profile-container">
        {/* Cover Photo */}
        <div className="relative w-full h-60 bg-gray-300">
          <img
            src={user.coverPic || "/static/cover-demo.jpg"}
            alt="cover"
            className="w-full h-full object-cover"
          />
          {/* Cover Upload */}
          <label className="absolute top-2 right-2 bg-white p-1 rounded-full cursor-pointer shadow">
            <Camera className="w-5 h-5" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageChange(e, "cover")}
              className="hidden"
            />
          </label>

          {/* Profile Picture */}
          <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
            <div className="relative">
              <img
                src={user.profilePic || "/default-profile.jpg"}
                alt="Profile"
                className="w-32 h-32 rounded-full border-4 border-white object-cover"
              />
              {/* Profile Upload */}
              <label className="absolute bottom-0 right-0 bg-white p-1 rounded-full cursor-pointer shadow">
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageChange(e, "profile")}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Main Profile Content */}
        <div className="mt-20 w-full max-w-4xl px-4">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-gray-600">Email: {user.email}</p>
            {user.age && <p className="text-gray-500">Âge: {user.age}</p>}
            
            {/* Rating Display */}
            <div className="flex items-center justify-center gap-3 mt-4">
              <Star className="text-yellow-500" size={20} />
              <Rating
                emptySymbol="fa fa-star-o fa-2x"
                fullSymbol="fa fa-star fa-2x text-yellow-500"
                initialRating={user.rating || 0}
                readonly
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-gray-700">
            <div className="flex items-center justify-center gap-2 bg-gray-100 p-4 rounded-xl">
              <MapPin className="text-yellow-500" />
              <span>{user.location || "Location not set"}</span>
            </div>
            <div className="flex items-center justify-center gap-2 bg-gray-100 p-4 rounded-xl">
              <User className="text-yellow-500" />
              <span>{user.occupation || "Occupation not set"}</span>
            </div>
            <div className="flex items-center justify-center gap-2 bg-gray-100 p-4 rounded-xl">
              <Calendar className="text-yellow-500" />
              <span>Membre depuis {new Date(user.createdAt || Date.now()).getFullYear()}</span>
            </div>
          </div>
          
          {/* Edit Profile Button */}
          <div className="mt-8 flex justify-center">
            <Button
              onClick={() => setIsEditing(true)}
              className="bg-yellow-500 text-white font-semibold py-2 px-6 rounded-full transition-all duration-300"
            >
              Edit Profile
            </Button>
          </div>
        </div>
      </div>
    );
  }
  
  // Edit Profile Mode
  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold text-black mb-6">Edit Profile</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="firstName" className="block text-black mb-1">First Name</label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-gray-100 text-black"
            placeholder="First Name"
            required
          />
        </div>

        <div>
          <label htmlFor="lastName" className="block text-black mb-1">Last Name</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-gray-100 text-black"
            placeholder="Last Name"
            required
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-black mb-1">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-gray-100 text-black"
            placeholder="Email"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-black mb-1">Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-gray-100 text-black"
            placeholder="New Password (optional)"
          />
        </div>

        <div className="flex items-center gap-3">
          <Star className="text-yellow-500" size={20} />
          <Rating
            emptySymbol="fa fa-star-o fa-2x"
            fullSymbol="fa fa-star fa-2x text-yellow-500"
            initialRating={formData.rating}
            onChange={handleRatingChange}
          />
        </div>

        <div className="flex gap-4">
          <Button
            type="submit"
            className="flex-1 bg-yellow-500 text-white font-semibold py-3 px-6 rounded-full transition-all duration-300"
          >
            Save Changes
          </Button>
          
          <Button
            type="button"
            onClick={() => setIsEditing(false)}
            className="flex-1 bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-full transition-all duration-300"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default UserProfile;