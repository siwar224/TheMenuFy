const express = require('express');
const axios = require('axios');
const router = express.Router();

// POST /api/recommendations
router.post('/', async (req, res) => {
  try {
    // Forward the JSON payload to Flask
    const flaskResponse = await axios.post(
      'http://localhost:5001/recommend',
      req.body,
      { headers: { 'Content-Type': 'application/json' } }
    );
    // Send back Flask's JSON data
    res.json(flaskResponse.data);
  } catch (error) {
    console.error('Error fetching recommendations from Flask:', error.message);
    res.status(500).json({ error: 'Recommendation service unavailable' });
  }
});

module.exports = router;