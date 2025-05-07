module.exports = function({ gender, weight, height, age, activityLevel, weightGoal }) {
    // Validate inputs
    if (isNaN(weight)) throw new Error("Invalid weight");
    if (isNaN(height)) throw new Error("Invalid height");
    if (isNaN(age)) throw new Error("Invalid age");
  
    // Mifflin-St Jeor Equation
    let bmr;
    if (gender === 'male') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }
  
    // Activity multipliers
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      'very active': 1.9
    };
  
    // Goal adjustments
    const goalMultipliers = {
      lose: 0.85,
      maintain: 1,
      gain: 1.15
    };
  
    // Calculate final calories
    const calories = Math.round(
      bmr * 
      activityMultipliers[activityLevel] * 
      goalMultipliers[weightGoal]
    );
  
    return calories;
  };