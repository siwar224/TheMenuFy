import { useState } from "react";
import axios from "axios";
import InputField from "../components/InputField";
import Button from "../components/button";

const AddReviewForm = ({ mealKitId, onReviewAdded }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        "http://localhost:5000/api/reviews",
        { mealKitId, rating, comment, photo },
        { 
          headers: {
            'Authorization': `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      setRating(5);
      setComment("");
      setPhoto("");
      onReviewAdded(); // 🔁 Refresh reviews after adding
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className=" p-4 rounded-xl">
      <h2 className="text-xl text-white mb-4">Laissez un avis</h2>

      <div className="mb-4">
        <label className="text-white">Note (1-5)</label>
        <InputField
          type="number"
          value={rating}
          min="1"
          max="5"
          onChange={(e) => setRating(e.target.value)}
          className="w-full p-2 rounded mt-1"
        />
      </div>

      <div className="mb-4">
        <label className="text-white">Commentaire</label>
        <InputField
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full p-2 rounded mt-1"
          placeholder="Votre expérience..."
        />
      </div>

      <div className="mb-4">
        <label className="text-white">Lien photo (optionnel)</label>
        <InputField
          type="text"
          value={photo}
          onChange={(e) => setPhoto(e.target.value)}
          className="w-full p-2 rounded mt-1"
          placeholder="URL d'une photo"
        />
      </div>

      <Button
        type="submit"
        className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded"
      >
        Envoyer
      </Button>
    </form>
  );
};

export default AddReviewForm;
