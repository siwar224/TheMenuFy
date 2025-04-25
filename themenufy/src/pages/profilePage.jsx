import React, { useState, useEffect } from "react";
import { MapPin, User, Calendar } from "lucide-react";
import PageLayout from "../components/PageLayout";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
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

    fetchProfile();
  }, []);

  if (loading) return <p className="text-center">Chargement du profil...</p>;
  if (error) return <p className="text-center text-red-500">{error}</p>;

  return (
    <PageLayout>
      <div className="flex flex-col items-center">
        {/* Cover Photo */}
        <div className="relative w-full h-60 bg-gray-300">
          <img
            src="/static/cover-demo.jpg"
            alt="cover"
            className="w-full h-full object-cover"
          />
          {/* Profile Picture */}
          <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
            <img
              src={user.profilePic || "/default-profile.jpg"}
              alt="Profile"
              className="w-32 h-32 rounded-full border-4 border-white object-cover"
            />
          </div>
        </div>

        {/* Main Profile Content */}
        <div className="mt-20 w-full max-w-4xl px-4">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-gray-600">Développeur Web | Passionné de Tech & Jeux</p>
            <p className="text-gray-500">Âge : {user.age}</p>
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
