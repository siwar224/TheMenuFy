import React, { useState, useEffect } from "react";
import { MapPin, User, Calendar, Camera } from "lucide-react";
import PageLayout from "../components/PageLayout";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No authentication token found!");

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
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleImageChange = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
  
    const formData = new FormData();
    formData.append("file", file); // NOT "image"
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
  

  if (loading) return <p className="text-center">Chargement du profil...</p>;
  if (error) return <p className="text-center text-red-500">{error}</p>;

  return (
    <PageLayout>
      <div className="flex flex-col items-center">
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
            <p className="text-gray-600">Développeur Web | Passionné de Tech & Jeux</p>
            <p className="text-gray-500">Âge : {user.age || "-"}</p>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-gray-700">
            <div className="flex items-center justify-center gap-2 bg-gray-100 p-4 rounded-xl">
              <MapPin className="text-yellow-500" />
              <span>Tunis, Tunisie</span>
            </div>
            <div className="flex items-center justify-center gap-2 bg-gray-100 p-4 rounded-xl">
              <User className="text-yellow-500" />
              <span>Étudiant à Esprit</span>
            </div>
            <div className="flex items-center justify-center gap-2 bg-gray-100 p-4 rounded-xl">
              <Calendar className="text-yellow-500" />
              <span>Membre depuis 2024</span>
            </div>
          </div>

          {/* Static Posts */}
          <div className="mt-10 space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Publications</h2>
            <div className="bg-white shadow p-4 rounded-lg">
              <p className="text-gray-800">
                🎉 Super fier de partager le premier prototype de mon app TheMenuFy, un outil de gestion de menus pour restaurants ! 🍽️
              </p>
              <span className="text-sm text-gray-500 block mt-2">Publié le 20 avril 2025</span>
            </div>
            <div className="bg-white shadow p-4 rounded-lg">
              <p className="text-gray-800">
                🚀 J'ai intégré une analyse de sentiment sur les avis clients. Très utile pour améliorer l'expérience utilisateur !
              </p>
              <span className="text-sm text-gray-500 block mt-2">Publié le 15 avril 2025</span>
            </div>
            <div className="bg-white shadow p-4 rounded-lg">
              <p className="text-gray-800">
                📸 Un petit break à Sidi Bou Said pour me ressourcer. Toujours magique ! 🌊
              </p>
              <span className="text-sm text-gray-500 block mt-2">Publié le 12 avril 2025</span>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Profile;