/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  
  return distance;
}

/**
 * Convert degrees to radians
 * @param {number} degrees - Degrees to convert
 * @returns {number} Radians
 */
function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate recommendation score based on distance and ratings
 * @param {number} distance - Distance in kilometers
 * @param {number} collegeRating - College rating (1-5)
 * @param {number} courseRating - Course rating (1-5)
 * @param {Object} weights - Scoring weights
 * @returns {number} Calculated score (0-100)
 */
function calculateScore(distance, collegeRating, courseRating, weights = {}) {
  const defaultWeights = {
    distance: 0.4,
    collegeRating: 0.3,
    courseRating: 0.3
  };
  
  const w = { ...defaultWeights, ...weights };
  
  // Normalize distance score (closer = higher score)
  // Using exponential decay: score decreases as distance increases
  const maxDistance = 1000; // Maximum reasonable distance in km
  const distanceScore = Math.max(0, 100 * Math.exp(-distance / (maxDistance * 0.3)));
  
  // Normalize ratings to 0-100 scale
  const collegeScore = (collegeRating / 5) * 100;
  const courseScore = (courseRating / 5) * 100;
  
  // Calculate weighted score
  const totalScore = 
    (distanceScore * w.distance) +
    (collegeScore * w.collegeRating) +
    (courseScore * w.courseRating);
  
  return Math.round(totalScore * 100) / 100; // Round to 2 decimal places
}

/**
 * Normalize and validate RIASEC trait
 * @param {string} trait - RIASEC trait
 * @returns {string} Normalized trait
 */
function normalizeRIASECTrait(trait) {
  if (!trait || typeof trait !== 'string') {
    throw new Error('RIASEC trait must be a valid string');
  }
  
  const validTraits = ['R', 'I', 'A', 'S', 'E', 'C'];
  const normalizedTrait = trait.toUpperCase().trim();
  
  if (!validTraits.includes(normalizedTrait)) {
    throw new Error(`Invalid RIASEC trait. Must be one of: ${validTraits.join(', ')}`);
  }
  
  return normalizedTrait;
}

/**
 * Validate coordinates
 * @param {number} latitude - Latitude value
 * @param {number} longitude - Longitude value
 * @returns {boolean} True if valid
 */
function validateCoordinates(latitude, longitude) {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error('Latitude and longitude must be numbers');
  }
  
  if (latitude < -90 || latitude > 90) {
    throw new Error('Latitude must be between -90 and 90');
  }
  
  if (longitude < -180 || longitude > 180) {
    throw new Error('Longitude must be between -180 and 180');
  }
  
  return true;
}

module.exports = {
  calculateDistance,
  calculateScore,
  normalizeRIASECTrait,
  validateCoordinates
};
