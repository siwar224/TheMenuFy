import { useState } from "react";
import axios from "axios";

const FeedbackForm = () => {
  const [rating, setRating] = useState(5);
  const [preference, setPreference] = useState("");
  const [suggestion, setSuggestion] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/feedbacks", { rating, preference, suggestion });
      alert("Feedback submitted! Thank you 🎉");
      setRating(5);
      setPreference("");
      setSuggestion("");
    } catch (err) {
      console.error(err);
      alert("Error submitting feedback.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
      <div>
        <label>Rating:</label>
        <input type="number" value={rating} min="1" max="5" onChange={(e) => setRating(e.target.value)} />
      </div>
      <div>
        <label>Preference:</label>
        <input type="text" value={preference} onChange={(e) => setPreference(e.target.value)} />
      </div>
      <div>
        <label>Suggestion:</label>
        <textarea value={suggestion} onChange={(e) => setSuggestion(e.target.value)} />
      </div>
      <button type="submit" className="bg-yellow-500 p-2 rounded">Submit Feedback</button>
    </form>
  );
};

export default FeedbackForm;
