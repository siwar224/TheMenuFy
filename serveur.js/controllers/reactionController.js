const MealKit = require('../models/MealKit');

// Handle like or dislike for a meal kit
exports.handleReaction = async (req, res) => {
  try {
    const { type } = req.body; // 'like' or 'dislike'
    const mealKitId = req.params.id;
    const userId = req.user.id; // Assuming req.user is set by auth middleware
    
    // Find the meal kit
    const mealKit = await MealKit.findById(mealKitId);
    
    if (!mealKit) {
      return res.status(404).json({ error: 'Meal kit not found' });
    }
    
    // Check if user has already liked or disliked
    const userLiked = mealKit.likes.includes(userId);
    const userDisliked = mealKit.dislikes.includes(userId);
    
    // Handle like
    if (type === 'like') {
      if (userLiked) {
        // User is removing like
        mealKit.likes = mealKit.likes.filter(id => id.toString() !== userId.toString());
      } else {
        // User is adding like
        mealKit.likes.push(userId);
        // Remove dislike if exists
        if (userDisliked) {
          mealKit.dislikes = mealKit.dislikes.filter(id => id.toString() !== userId.toString());
        }
      }
    } 
    // Handle dislike
    else if (type === 'dislike') {
      if (userDisliked) {
        // User is removing dislike
        mealKit.dislikes = mealKit.dislikes.filter(id => id.toString() !== userId.toString());
      } else {
        // User is adding dislike
        mealKit.dislikes.push(userId);
        // Remove like if exists
        if (userLiked) {
          mealKit.likes = mealKit.likes.filter(id => id.toString() !== userId.toString());
        }
      }
    } else {
      return res.status(400).json({ error: 'Invalid reaction type' });
    }
    
    // Save the updated meal kit
    await mealKit.save();
    
    return res.status(200).json({
      success: true,
      likesCount: mealKit.likes.length,
      dislikesCount: mealKit.dislikes.length,
      userLiked: mealKit.likes.includes(userId),
      userDisliked: mealKit.dislikes.includes(userId)
    });
    
  } catch (error) {
    console.error('Error handling reaction:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

