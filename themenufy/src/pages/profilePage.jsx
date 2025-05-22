import React, { useState, useEffect } from "react";
import {
  MapPin,
  User,
  Calendar,
  Camera,
  Mail,
  Phone,
  Link,
  Edit,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
} from "lucide-react";
import PageLayout from "../components/PageLayout";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioText, setBioText] = useState("");
  const [userMealKits, setUserMealKits] = useState([]);
  const [mealsLoading, setMealsLoading] = useState(true);
  const [mealKits, setMealKits] = useState([]);
    const [followers, setFollowers] = useState([]);
    const [following, setFollowing] = useState([]);
    const [showFollowers, setShowFollowers] = useState(false);
    const [showFollowing, setShowFollowing] = useState(false);

  const decodeJWT = (token) => {
    const base64Url = token.split(".")[1]; // Get the payload part (second part of the JWT)
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/"); // Replace URL-safe base64 characters
    const decodedData = JSON.parse(atob(base64)); // Decode base64 to JSON
    return decodedData;
  };
const [healthProfile, setHealthProfile] = useState(null);

useEffect(() => {
  const fetchHealthProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/health/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setHealthProfile(data);
      }
    } catch (err) {
      console.error("Erreur chargement profil santé :", err);
    }
  };

  fetchHealthProfile();
}, []);

  useEffect(() => {
    const fetchMealKits = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const decoded = decodeJWT(token);
        }

        const decoded = decodeJWT(token);
        const userId = decoded.userId || decoded.id || decoded._id; // depending on your backend
        if (!userId) {
          setError("ID utilisateur introuvable dans le token.");
          setMealsLoading(false);
          return;
        }

        const response = await fetch(
          `http://localhost:5000/api/mealkits/user/${userId}`
        );
        if (!response.ok) {
          throw new Error("Erreur lors du chargement des kits repas.");
        }

        const data = await response.json();
        const mealsWithInteractions = data.map((meal) => ({
          ...meal,
          likes: meal.likes?.length || 0,
          dislikes: meal.dislikes?.length || 0,
          userLiked: meal.likes?.includes(userId),
          userDisliked: meal.dislikes?.includes(userId),
        }));
        setUserMealKits(mealsWithInteractions);
      } catch (err) {
        console.error(err);
        setError("Erreur de chargement : " + err.message);
      } finally {
        setMealsLoading(false);
      }
    };

    fetchMealKits();
  }, []);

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
      setBioText(data.bio || "");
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

  const saveBio = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://localhost:5000/api/users/update-bio",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ bio: bioText }),
        }
      );

      if (!response.ok) throw new Error("Failed to update bio");

      setIsEditingBio(false);
      fetchProfile(); // Refresh user data
    } catch (error) {
      console.error("Error updating bio:", error.message);
    }
  };

  const handleReaction = async (mealKitId, type) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/mealkits/${mealKitId}/reaction`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ type }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        setUserMealKits((prev) =>
          prev.map((kit) =>
            kit._id === mealKitId
              ? {
                  ...kit,
                  likes: data.likesCount,
                  dislikes: data.dislikesCount,
                  userLiked: data.userLiked,
                  userDisliked: data.userDisliked,
                }
              : kit
          )
        );
      } else {
        console.error(data.error || "Une erreur s’est produite.");
      }
    } catch (err) {
      console.error("Erreur réaction :", err.message);
    }
  };

  // Format date to a readable string
  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("fr-FR", options);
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
        <div className="mt-20 w-full max-w-6xl px-4">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-white">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-white">
              Développeur Web | Passionné de Tech & Jeux
            </p>

  <div className="mt-2 text-white flex justify-center gap-6">
            <div onClick={() => setShowFollowers(!showFollowers)} className="cursor-pointer">
              <span className="font-bold">{followers.length}</span><br />
              <span className="text-sm">Abonnés</span>
            </div>
            <div onClick={() => setShowFollowing(!showFollowing)} className="cursor-pointer">
              <span className="font-bold">{following.length}</span><br />
              <span className="text-sm">Abonnements</span>
            </div>
          </div>

          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-gray-700">
            <div className="flex items-center justify-center gap-2 bg-gray-100 p-4 rounded-xl">
              <MapPin className="text-red-400" />
              <span>Tunis, Tunisie</span>
            </div>
            <div className="flex items-center justify-center gap-2 bg-gray-100 p-4 rounded-xl">
              <User className="text-red-400" />
              <span>Étudiant à Esprit</span>
            </div>
            <div className="flex items-center justify-center gap-2 bg-gray-100 p-4 rounded-xl">
              <Calendar className="text-red-400" />
              <span>Membre depuis 2024</span>
            </div>
          </div>

          {/* Two-column layout for Publications and Bio */}
          <div className="mt-10 flex flex-col md:flex-row gap-6">
            {/* Bio and Information Section - 1/3 width on larger screens */}
            <div className="w-full md:w-1/3 space-y-6">
              <div className="bg-white shadow p-6 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">
                    À propos de moi
                  </h2>
                  <button
                    onClick={() => setIsEditingBio(!isEditingBio)}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>

                {isEditingBio ? (
                  <div className="space-y-3">
                    <textarea
                      className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-300 focus:border-blue-300"
                      rows="5"
                      value={bioText}
                      onChange={(e) => setBioText(e.target.value)}
                      placeholder="Parlez un peu de vous..."
                    ></textarea>
                    <div className="flex justify-end gap-2">
                      <button
                        className="px-3 py-1 bg-gray-200 rounded-md hover:bg-gray-300"
                        onClick={() => {
                          setBioText(user.bio || "");
                          setIsEditingBio(false);
                        }}
                      >
                        Annuler
                      </button>
                      <button
                        className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                        onClick={saveBio}
                      >
                        Enregistrer
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-700">
                    {user.bio ||
                      "Aucune biographie disponible. Cliquez sur l'icône de modification pour ajouter votre bio."}
                  </p>
                )}
              </div>

              <div className="bg-white shadow p-6 rounded-lg">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  Informations de contact
                </h2>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2 text-gray-700">
                    <Mail className="w-5 h-5 text-gray-500" />
                    <span>{user.email}</span>
                  </li>
                  <li className="flex items-center gap-2 text-gray-700">
                    <Phone className="w-5 h-5 text-gray-500" />
                    <span>{user.phone || "Non renseigné"}</span>
                  </li>
                  <li className="flex items-center gap-2 text-gray-700">
                    <Link className="w-5 h-5 text-gray-500" />
                    <span>{user.website || "Non renseigné"}</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white shadow p-6 rounded-lg">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  Mes statistiques
                </h2>
<div className="flex justify-between">
  <span className="text-gray-600">Âge</span>
  <span className="font-semibold">{healthProfile?.age || "-"}</span>
</div>
<div className="flex justify-between">
  <span className="text-gray-600">Genre</span>
  <span className="font-semibold">{healthProfile?.gender || "-"}</span>
</div>
<div className="flex justify-between">
  <span className="text-gray-600">Hauteur</span>
  <span className="font-semibold">{healthProfile?.height || "-"}</span>
</div>
<div className="flex justify-between">
  <span className="text-gray-600">Poids</span>
  <span className="font-semibold">{healthProfile?.weight || "-"}</span>
</div>
<div className="flex justify-between">
  <span className="text-gray-600">Objectif poids</span>
  <span className="font-semibold">{healthProfile?.weightGoal || "-"}</span>
</div>
<div className="flex justify-between">
  <span className="text-gray-600">Calories / jour</span>
  <span className="font-semibold">{healthProfile?.dailyCalories || "-"}</span>
</div>

              </div>
            </div>

            {/* Publications Section - Facebook-style Posts */}
            <div className="w-full md:w-2/3 space-y-6">
              <h2 className="text-2xl font-bold text-white">Mes Kits Repas</h2>

              {mealsLoading ? (
                <p className="text-white">Chargement des kits repas...</p>
              ) : error ? (
                <p className="text-red-400">{error}</p>
              ) : userMealKits.length === 0 ? (
                <p className="text-white">
                  Aucun kit repas créé pour le moment.
                </p>
              ) : (
                <div className="space-y-6">
                  {userMealKits.map((mealKit) => (
                    <div
                      key={mealKit._id}
                      className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
                    >
                      {/* Post Header */}
                      <div className="p-4 border-b">
                        <div className="flex items-center space-x-3">
                          <img
                            src={user.profilePic || "/default-profile.jpg"}
                            alt="Profile"
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <h3 className="font-semibold text-gray-800">
                              {user.firstName} {user.lastName}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {formatDate(mealKit.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Post Content */}
                      <div className="p-4">
                        <h3 className="font-bold text-lg text-gray-800">
                          {mealKit.name}
                        </h3>
                        <p className="text-gray-600 mt-2">
                          {mealKit.description}
                        </p>
                        <p className="font-bold text-red-500 mt-2">
                          {mealKit.price} €
                        </p>
                      </div>

                      {/* Post Image */}
                      {(mealKit.image ||
                        (mealKit.images && mealKit.images[0])) && (
                        <div className="bg-black">
                          <img
                            src={mealKit.image || mealKit.images[0]}
                            alt={mealKit.name}
                            className="w-full max-h-[400px] object-contain bg-black"
                          />
                        </div>
                      )}

                      {/* Post Engagement Stats */}
                      <div className="px-4 py-2 border-t border-b text-sm text-gray-500">
                        <div className="flex justify-between">
                          <span>{mealKit.likes} likes</span>
                          <span>{mealKit.dislikes} dislikes</span>
                        </div>
                      </div>

                      {/* Post Actions */}
                      {/* Actions */}
                      <div className="px-4 py-2 flex justify-around border-t">
                        <button
                          onClick={() => handleReaction(mealKit._id, "like")}
                          className={`flex items-center gap-1 px-3 py-1 rounded-md hover:bg-gray-100 ${
                            mealKit.userLiked
                              ? "text-blue-500 font-semibold"
                              : "text-gray-600"
                          }`}
                        >
                          <ThumbsUp className="w-5 h-5" />
                          <span>J'aime</span>
                        </button>
                        <button
                          onClick={() => handleReaction(mealKit._id, "dislike")}
                          className={`flex items-center gap-1 px-3 py-1 rounded-md hover:bg-gray-100 ${
                            mealKit.userDisliked
                              ? "text-red-500 font-semibold"
                              : "text-gray-600"
                          }`}
                        >
                          <ThumbsDown className="w-5 h-5" />
                          <span>Je n'aime pas</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Profile;
