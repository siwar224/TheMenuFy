import { useState, useEffect } from "react";
import axios from "axios";
import PageLayout from "../components/PageLayout";
import AddReviewForm from "../components/AddReviewForm";
import { useParams } from "react-router-dom"; // 👈 Good

const MealKitReviewsPage = () => {
  // ⬅️ Start your function FIRST
  const { mealKitId } = useParams();
  const [reviews, setReviews] = useState([]); // ✅ Now it's correct (inside the function)

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`/api/reviews/${mealKitId}`);
      setReviews(Array.isArray(response.data) ? response.data : []); // extra safety
    } catch (error) {
      console.error(error);
      setReviews([]);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [mealKitId]);

  return (
    <PageLayout title="Avis sur ce Kit Repas">
      <div className="flex flex-col gap-6">
        <AddReviewForm mealKitId={mealKitId} onReviewAdded={fetchReviews} />

        <h2 className="text-2xl text-white mt-8">Avis des utilisateurs</h2>

        {reviews.length === 0 ? (
          <p className="text-gray-300">Aucun avis pour le moment.</p>
        ) : (
          reviews.map((review) => (
            <div
              key={review._id}
              className="bg-gray-700 p-4 rounded-xl shadow-md flex flex-col gap-2"
            >
              <div className="flex items-center gap-3">
                {review.user?.profilePic && ( // small safe optional chaining
                  <img
                    src={review.user.profilePic}
                    alt="User"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="text-white font-semibold">
                    {review.user?.firstName} {review.user?.lastName}
                  </p>
                  <p className="text-yellow-400">
                    {"⭐".repeat(review.rating)}
                  </p>
                </div>
              </div>
              <p className="text-gray-200 mt-2">{review.comment}</p>
              {review.sentiment && (
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                    review.sentiment === "positive"
                      ? "bg-green-600 text-white"
                      : review.sentiment === "negative"
                      ? "bg-red-600 text-white"
                      : "bg-gray-500 text-white"
                  }`}
                >
                  {review.sentiment === "positive"
                    ? "Positif"
                    : review.sentiment === "negative"
                    ? "Négatif"
                    : "Neutre"}
                </span>
              )}

              {review.photo && (
                <img
                  src={review.photo}
                  alt="Avis photo"
                  className="rounded-md mt-2"
                />
              )}
            </div>
          ))
        )}
      </div>
    </PageLayout>
  );
};

export default MealKitReviewsPage;
