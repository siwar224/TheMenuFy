import React, { useState } from "react";
import { FaStar, FaRegStar, FaHeart, FaRegHeart, FaComment } from "react-icons/fa";
import BlurContainer from "../components/blurContainer";
import Button from "../components/button";

const ReviewsPage = () => {
  const [reviews, setReviews] = useState([
    {
      id: 1,
      user: "Alice",
      description: "Excellent repas, je recommande!",
      image: "/meal1.jpg",
      rating: 5,
      likes: 3,
      comments: [{ user: "Bob", text: "Ça a l'air délicieux!" }],
      liked: false,
    },
  ]);

  const [newReview, setNewReview] = useState({ description: "", image: "", rating: 0 });
  const [newComments, setNewComments] = useState({}); // comment per review ID

  const handleLike = (id) => {
    setReviews(reviews.map(r => r.id === id ? { ...r, likes: r.liked ? r.likes - 1 : r.likes + 1, liked: !r.liked } : r));
  };

  const handleComment = (id) => {
    const commentText = newComments[id]?.trim();
    if (!commentText) return;

    const comment = { user: "You", text: commentText }; // replace with actual user in future
    setReviews(reviews.map(r => r.id === id ? { ...r, comments: [...r.comments, comment] } : r));
    setNewComments({ ...newComments, [id]: "" });
  };

  const handlePostReview = () => {
    if (!newReview.rating) return; // Require at least a rating
  
    const hasText = newReview.description.trim() !== "";
    const hasImage = !!newReview.image;
  
    if (!hasText && !hasImage) return; // Don't post empty reviews
  
    const newEntry = {
      ...newReview,
      id: reviews.length + 1,
      user: "You",
      likes: 0,
      comments: [],
      liked: false,
    };
  
    setReviews([...reviews, newEntry]);
    setNewReview({ description: "", image: "", rating: 0 });
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center py-10 px-4 sm:px-6 lg:px-16 bg-cover bg-center" 
         style={{ backgroundImage: "url('/bg.jpg')" }}>

      <div className="absolute inset-0 bg-black bg-opacity-50"></div>

      <div className="relative z-10 w-full max-w-4xl text-center">
        <h1 className="text-3xl md:text-5xl font-bold text-white mb-8 pt-24">Avis des Clients</h1>

        {/* Formulaire d'ajout d'avis */}
        <BlurContainer className="w-full p-6 rounded-2xl bg-black bg-opacity-60">
          <h2 className="text-white text-xl mb-4">Ajoutez votre avis</h2>
          <textarea 
            className="w-full p-2 rounded-md mb-2 bg-gray-800 text-white" 
            placeholder="Décrivez votre expérience..." 
            value={newReview.description} 
            onChange={(e) => setNewReview({ ...newReview, description: e.target.value })} 
          />
          <input 
            type="file" 
            accept="image/*,video/*" 
            className="mb-2 text-white"
            onChange={(e) => setNewReview({ ...newReview, image: URL.createObjectURL(e.target.files[0]) })} 
          />
          <div className="flex space-x-1 mb-2 justify-center">
            {[1, 2, 3, 4, 5].map(star => (
              <button key={star} onClick={() => setNewReview({ ...newReview, rating: star })}>
                {star <= newReview.rating ? <FaStar className="text-yellow-500" /> : <FaRegStar className="text-gray-400" />}
              </button>
            ))}
          </div>
          <Button onClick={handlePostReview} className="bg-yellow-500 text-white px-4 py-2 rounded-full">Publier</Button>
        </BlurContainer>

        {/* Liste des avis */}
        <div className="w-full mt-6 space-y-6">
          {reviews.map(review => (
            <BlurContainer key={review.id} className="p-4 rounded-xl bg-black bg-opacity-70">
              <div className="text-white mb-2"><strong>{review.user}</strong></div>
              <p className="text-white mb-2">{review.description}</p>
              {review.image && <img src={review.image} alt="Review" className="rounded-lg w-full mb-2" />}
              <div className="flex items-center mb-2">
                {[...Array(review.rating)].map((_, i) => <FaStar key={i} className="text-yellow-500" />)}
              </div>
              <div className="flex items-center space-x-4 text-white mb-4">
                <button onClick={() => handleLike(review.id)}>
                  {review.liked ? <FaHeart className="text-red-500" /> : <FaRegHeart />} {review.likes}
                </button>
                <span><FaComment /> {review.comments.length}</span>
              </div>

              {/* Comments section */}
              <div className="text-left text-sm text-white space-y-2 mb-2">
                {review.comments.map((c, index) => (
                  <div key={index} className="bg-gray-800 bg-opacity-60 p-2 rounded-md">
                    <strong>{c.user}:</strong> {c.text}
                  </div>
                ))}
              </div>

              {/* Comment input */}
              <div className="flex items-center gap-2">
                <input 
                  type="text"
                  placeholder="Ajouter un commentaire..."
                  value={newComments[review.id] || ""}
                  onChange={(e) => setNewComments({ ...newComments, [review.id]: e.target.value })}
                  className="flex-1 px-2 py-1 rounded-md bg-gray-700 text-white"
                />
                <Button onClick={() => handleComment(review.id)} className="text-sm bg-blue-500 text-white px-3 py-1 rounded-full">
                  Commenter
                </Button>
              </div>
            </BlurContainer>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReviewsPage;
