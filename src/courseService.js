const db = require('./database');
const { calculateDistance, calculateScore } = require('./utils');

/**
 * Get courses by RIASEC trait with recommendation scores
 * @param {string} riasecTrait - RIASEC trait (R, I, A, S, E, C)
 * @param {number} userLat - User latitude
 * @param {number} userLon - User longitude
 * @param {Object} weights - Scoring weights
 * @param {number} limit - Maximum number of results
 * @returns {Promise<Array>} Array of recommended courses
 */
async function getRecommendedCourses(riasecTrait, userLat, userLon, weights = {}, limit = 50) {
  try {
    // Query to get all courses matching the RIASEC trait
    const query = `
      SELECT 
        college_name,
        latitude,
        longitude,
        course_name,
        degree_level,
        riasec_trait,
        potential_professions,
        college_rating_placeholder,
        course_rating_placeholder
      FROM courses 
      WHERE UPPER(riasec_trait) = UPPER($1)
      ORDER BY college_name, course_name
    `;
    
    const result = await db.query(query, [riasecTrait]);
    
    if (result.rows.length === 0) {
      return [];
    }
    
    // Calculate scores for each course
    const coursesWithScores = result.rows.map(course => {
      const distance = calculateDistance(
        userLat, 
        userLon, 
        parseFloat(course.latitude), 
        parseFloat(course.longitude)
      );
      
      const score = calculateScore(
        distance,
        course.college_rating_placeholder || 3.5, // Default rating if null
        course.course_rating_placeholder || 3.5,  // Default rating if null
        weights
      );
      
      return {
        College_Name: course.college_name,
        Latitude: parseFloat(course.latitude),
        Longitude: parseFloat(course.longitude),
        Course_Name: course.course_name,
        Degree_Level: course.degree_level,
        RIASEC_Trait: course.riasec_trait,
        Potential_Professions: course.potential_professions,
        College_Rating_Placeholder: course.college_rating_placeholder || 3.5,
        Course_Rating_Placeholder: course.course_rating_placeholder || 3.5,
        distance: Math.round(distance * 100) / 100, // Round to 2 decimal places
        score: score
      };
    });
    
    // Sort by score (highest first) and limit results
    return coursesWithScores
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
      
  } catch (error) {
    console.error('Error getting recommended courses:', error);
    throw new Error('Failed to fetch course recommendations');
  }
}

/**
 * Get all available RIASEC traits from the database
 * @returns {Promise<Array>} Array of RIASEC traits
 */
async function getAvailableTraits() {
  try {
    const query = `
      SELECT DISTINCT UPPER(riasec_trait) as trait 
      FROM courses 
      WHERE riasec_trait IS NOT NULL 
      ORDER BY trait
    `;
    
    const result = await db.query(query);
    return result.rows.map(row => row.trait);
  } catch (error) {
    console.error('Error getting available traits:', error);
    throw new Error('Failed to fetch available RIASEC traits');
  }
}

/**
 * Get course statistics
 * @returns {Promise<Object>} Course statistics
 */
async function getCourseStats() {
  try {
    const queries = [
      'SELECT COUNT(*) as total_courses FROM courses',
      'SELECT COUNT(DISTINCT college_name) as total_colleges FROM courses',
      'SELECT COUNT(DISTINCT riasec_trait) as total_traits FROM courses WHERE riasec_trait IS NOT NULL',
      `SELECT 
         riasec_trait, 
         COUNT(*) as count 
       FROM courses 
       WHERE riasec_trait IS NOT NULL 
       GROUP BY riasec_trait 
       ORDER BY count DESC`
    ];
    
    const [totalCourses, totalColleges, totalTraits, traitDistribution] = await Promise.all([
      db.query(queries[0]),
      db.query(queries[1]),
      db.query(queries[2]),
      db.query(queries[3])
    ]);
    
    return {
      totalCourses: parseInt(totalCourses.rows[0].total_courses),
      totalColleges: parseInt(totalColleges.rows[0].total_colleges),
      totalTraits: parseInt(totalTraits.rows[0].total_traits),
      traitDistribution: traitDistribution.rows.map(row => ({
        trait: row.riasec_trait,
        count: parseInt(row.count)
      }))
    };
  } catch (error) {
    console.error('Error getting course stats:', error);
    throw new Error('Failed to fetch course statistics');
  }
}

module.exports = {
  getRecommendedCourses,
  getAvailableTraits,
  getCourseStats
};
