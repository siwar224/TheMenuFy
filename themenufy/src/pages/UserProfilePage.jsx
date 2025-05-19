// pages/UserProfilePage.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Camera,
  ThumbsUp,
  ThumbsDown,
  UserPlus,
  Mail,
  Phone,
  Link,
} from "lucide-react";
import PageLayout from "../components/PageLayout";

const UserProfilePage = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mealKits, setMealKits] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);

  const decodeJWT = (token) => {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  };

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setUser(data);
    } catch (err) {
      setError("Utilisateur introuvable");
    } finally {
      setLoading(false);
    }
  };

  const fetchMealKits = async () => {
    try {
      const token = localStorage.getItem("token");
      const decoded = decodeJWT(token);
      const currentUserId = decoded.id || decoded.userId;

      const res = await fetch(`http://localhost:5000/api/mealkits/user/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const mealsWithInteractions = data.map((meal) => ({
        ...meal,
        likes: meal.likes?.length || 0,
        dislikes: meal.dislikes?.length || 0,
        userLiked: meal.likes?.includes(currentUserId),
        userDisliked: meal.dislikes?.includes(currentUserId),
      }));
      setMealKits(mealsWithInteractions);
    } catch (err) {
      console.error("Erreur chargement des kits utilisateur:", err);
    }
  };

  const fetchFollowData = async () => {
    try {
      const token = localStorage.getItem("token");
      const [resFollowers, resFollowing] = await Promise.all([
        fetch(`http://localhost:5000/api/users/${id}/followers`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`http://localhost:5000/api/users/${id}/following`, {
          headers: { Authorization: `Bearer ${token}` },
        })
      ]);
      setFollowers(await resFollowers.json());
      setFollowing(await resFollowing.json());
    } catch (err) {
      console.error("Erreur chargement abonnés:", err);
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchMealKits();
    fetchFollowData();
  }, [id]);

  const handleFollowToggle = async () => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:5000/api/users/${id}/follow`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      setIsFollowing(!isFollowing);
      fetchFollowData();
    } catch (err) {
      console.error("Erreur suivi:", err);
    }
  };

  const handleReaction = async (mealKitId, type) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/mealkits/${mealKitId}/reaction`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type }),
      });
      const data = await res.json();
      if (res.ok) {
        setMealKits((prev) =>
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
      }
    } catch (err) {
      console.error("Erreur réaction:", err);
    }
  };

  if (loading) return <p className="text-center text-white">Chargement...</p>;
  if (error) return <p className="text-center text-red-500">{error}</p>;

  return (
    <PageLayout>
      <div className="flex flex-col items-center">
        <div className="relative w-full h-60 bg-gray-300">
          <img
            src={user.coverPic || "/static/cover-demo.jpg"}
            alt="cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
            <img
              src={user.profilePic || "/default-profile.jpg"}
              alt="Profile"
              className="w-32 h-32 rounded-full border-4 border-white object-cover"
            />
          </div>
        </div>

        <div className="mt-20 w-full max-w-4xl px-4 text-center">
          <h1 className="text-3xl font-bold text-white">{user.firstName} {user.lastName}</h1>
          <p className="text-white">{user.bio || "Aucune biographie disponible."}</p>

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

          <button
            onClick={handleFollowToggle}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            {isFollowing ? "Suivi" : "Suivre"}
            <UserPlus className="inline ml-2 w-4 h-4" />
          </button>
        </div>

        {/* Followers/Following */}
        {showFollowers && (
          <div className="absolute top-20 z-50 bg-white text-black p-4 rounded-md shadow max-w-sm">
            <h3 className="font-semibold mb-2">Abonnés</h3>
            {followers.map(f => (
              <div key={f._id} className="flex gap-2 items-center py-1">
                <img src={f.profilePic || "/default-profile.jpg"} className="w-8 h-8 rounded-full" />
                <span>{f.firstName} {f.lastName}</span>
              </div>
            ))}
            <button onClick={() => setShowFollowers(false)} className="text-sm mt-2 text-blue-600">Fermer</button>
          </div>
        )}

        {showFollowing && (
          <div className="absolute top-20 z-50 bg-white text-black p-4 rounded-md shadow max-w-sm">
            <h3 className="font-semibold mb-2">Abonnements</h3>
            {following.map(f => (
              <div key={f._id} className="flex gap-2 items-center py-1">
                <img src={f.profilePic || "/default-profile.jpg"} className="w-8 h-8 rounded-full" />
                <span>{f.firstName} {f.lastName}</span>
              </div>
            ))}
            <button onClick={() => setShowFollowing(false)} className="text-sm mt-2 text-blue-600">Fermer</button>
          </div>
        )}

        {/* Meal Kits */}
        <div className="w-full max-w-4xl px-4 mt-10">
          <h3 className="text-2xl font-bold text-white mb-4">Kits Repas publiés</h3>
          {mealKits.length === 0 ? (
            <p className="text-gray-300">Cet utilisateur n'a pas encore créé de kits repas.</p>
          ) : (
            <div className="space-y-6">
              {mealKits.map((kit) => (
                <div key={kit._id} className="bg-white rounded-lg overflow-hidden shadow-md">
                  <div className="p-4 border-b">
                    <h3 className="font-bold text-lg text-gray-800">{kit.name}</h3>
                    <p className="text-gray-600 mt-2">{kit.description}</p>
                    <p className="font-bold text-red-500 mt-2">{kit.price} €</p>
                  </div>
                  {(kit.image || (kit.images && kit.images[0])) && (
                    <img
                      src={kit.image || kit.images[0]}
                      alt={kit.name}
                      className="w-full max-h-[400px] object-contain"
                    />
                  )}
                  <div className="px-4 py-2 border-t border-b text-sm text-gray-500 flex justify-between">
                    <span>{kit.likes} likes</span>
                    <span>{kit.dislikes} dislikes</span>
                  </div>
                  <div className="px-4 py-2 flex justify-around border-t">
                    <button
                      onClick={() => handleReaction(kit._id, "like")}
                      className={`flex items-center gap-1 px-3 py-1 rounded-md hover:bg-gray-100 ${kit.userLiked ? "text-blue-500 font-semibold" : "text-gray-600"}`}
                    >
                      <ThumbsUp className="w-5 h-5" /> <span>J'aime</span>
                    </button>
                    <button
                      onClick={() => handleReaction(kit._id, "dislike")}
                      className={`flex items-center gap-1 px-3 py-1 rounded-md hover:bg-gray-100 ${kit.userDisliked ? "text-red-500 font-semibold" : "text-gray-600"}`}
                    >
                      <ThumbsDown className="w-5 h-5" /> <span>Je n'aime pas</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default UserProfilePage;
