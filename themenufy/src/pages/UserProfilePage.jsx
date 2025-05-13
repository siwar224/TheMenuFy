// pages/UserProfilePage.jsx
import React, { useEffect, useState } from "react";
import { useParams, } from "react-router-dom";
import { Mail, Phone, Link, UserPlus, Users } from "lucide-react";
import PageLayout from "../components/PageLayout";


const UserProfilePage = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFollowing, setIsFollowing] = useState(false);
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
  const token = localStorage.getItem("token");
const currentUserId = token ? decodeJWT(token).id : null;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`http://localhost:5000/api/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Utilisateur introuvable");
        const data = await res.json();
        setUser(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchMealKits = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`http://localhost:5000/api/mealkits/user/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setMealKits(data);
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

    fetchUser();
    fetchMealKits();
    fetchFollowData();
  }, [id]);

  const handleFollowToggle = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:5000/api/users/${id}/follow`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) throw new Error("Erreur lors du suivi/de l'arrêt du suivi");

    // Update state locally without requiring a refresh
    setIsFollowing((prev) => !prev);
    setUser((prevUser) => {
      if (!prevUser) return prevUser;
      return {
        ...prevUser,
        followers: isFollowing
          ? prevUser.followers.filter((uid) => uid !== currentUserId)
          : [...prevUser.followers, currentUserId],
      };
    });
  } catch (err) {
    console.error(err);
  }
};


  if (loading) return <p className="text-center text-white">Chargement...</p>;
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
          <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
            <img
              src={user.profilePic || "/default-profile.jpg"}
              alt="Profile"
              className="w-32 h-32 rounded-full border-4 border-white object-cover"
            />
          </div>
        </div>

        {/* Profile Info */}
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
  onClick={handleFollowToggle}  // ✅ use the improved handler
  className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
>
  {isFollowing ? "Suivi" : "Suivre"}
  <UserPlus className="inline ml-2 w-4 h-4" />
</button>
        </div>

        {/* Followers/Following Modal */}
        {showFollowers && (
          <div className="absolute top-20 z-50 bg-white text-black p-4 rounded-md shadow max-w-sm">
            <h3 className="font-semibold mb-2">Abonnés</h3>
            {followers.map(f => (
              <Link
  to={`/user/${f._id}`}
  key={f._id}
  className="flex gap-2 items-center py-1 hover:bg-gray-100 p-1 rounded-md"
  onClick={() => setShowFollowers(false)}
>
  <img src={f.profilePic || "/default-profile.jpg"} className="w-8 h-8 rounded-full" />
  <span>{f.firstName} {f.lastName}</span>
</Link>

            ))}
            <button onClick={() => setShowFollowers(false)} className="text-sm mt-2 text-blue-600">Fermer</button>
          </div>
        )}

        {showFollowing && (
          <div className="absolute top-20 z-50 bg-white text-black p-4 rounded-md shadow max-w-sm">
            <h3 className="font-semibold mb-2">Abonnements</h3>
            {following.map(f => (
              <Link
  to={`/user/${f._id}`}
  key={f._id}
  className="flex gap-2 items-center py-1 hover:bg-gray-100 p-1 rounded-md"
  onClick={() => setShowFollowing(false)}
>
  <img src={f.profilePic || "/default-profile.jpg"} className="w-8 h-8 rounded-full" />
  <span>{f.firstName} {f.lastName}</span>
</Link>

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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mealKits.map((kit) => (
                <div key={kit._id} className="bg-white rounded-lg overflow-hidden shadow-md">
                  <div className="p-4 border-b">
                    <h3 className="font-bold text-lg text-gray-800">{kit.name}</h3>
                    <p className="text-gray-600 mt-2">{kit.description}</p>
                    <p className="font-bold text-red-500 mt-2">{kit.price} €</p>
                  </div>
                  {kit.image && (
                    <img
                      src={kit.image}
                      alt={kit.name}
                      className="w-full max-h-96 object-cover"
                    />
                  )}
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
