const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const db = require('../src/database');

/**
 * Map full RIASEC trait names to single letters
 */
function mapRIASECTrait(trait) {
  const mapping = {
    'Realistic': 'R',
    'Investigative': 'I',
    'Artistic': 'A',
    'Social': 'S',
    'Enterprising': 'E',
    'Conventional': 'C'
  };
  return mapping[trait] || trait;
}

/**
 * Create the courses table
 */
async function createTable() {
  // Drop existing table if it exists
  const dropTableQuery = 'DROP TABLE IF EXISTS courses;';
  
  const createTableQuery = `
    CREATE TABLE courses (
      id SERIAL PRIMARY KEY,
      college_name VARCHAR(255) NOT NULL,
      latitude DECIMAL(10, 8) NOT NULL,
      longitude DECIMAL(11, 8) NOT NULL,
      course_name VARCHAR(255) NOT NULL,
      degree_level VARCHAR(50) NOT NULL,
      riasec_trait VARCHAR(1) NOT NULL,
      potential_professions TEXT,
      college_rating_placeholder DECIMAL(3, 2),
      course_rating_placeholder DECIMAL(3, 2),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  try {
    await db.query(dropTableQuery);
    console.log('🗑️  Dropped existing table if it existed');
    
    await db.query(createTableQuery);
    console.log('✅ Table "courses" created successfully');
  } catch (error) {
    console.error('❌ Error creating table:', error);
    throw error;
  }
}

/**
 * Generate random rating between 2.5 and 5.0
 */
function generateRandomRating() {
  return Math.round((Math.random() * 2.5 + 2.5) * 100) / 100;
}

/**
 * Parse CSV and insert data into database
 */
async function migrateData() {
  const csvFilePath = path.join(__dirname, '../course.csv');
  
  if (!fs.existsSync(csvFilePath)) {
    throw new Error(`CSV file not found at: ${csvFilePath}`);
  }

  const courses = [];
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvFilePath)
      .pipe(csv())
      .on('data', (row) => {
        // Generate random ratings if they're empty
        const collegeRating = row.College_Rating_Placeholder || generateRandomRating();
        const courseRating = row.Course_Rating_Placeholder || generateRandomRating();
        
        courses.push({
          college_name: row.College_Name?.trim(),
          latitude: parseFloat(row.Latitude),
          longitude: parseFloat(row.Longitude),
          course_name: row.Course_Name?.trim(),
          degree_level: row.Degree_Level?.trim(),
          riasec_trait: mapRIASECTrait(row.RIASEC_Trait?.trim()),
          potential_professions: row.Potential_Professions?.trim(),
          college_rating_placeholder: parseFloat(collegeRating),
          course_rating_placeholder: parseFloat(courseRating)
        });
      })
      .on('end', async () => {
        console.log(`📊 Parsed ${courses.length} courses from CSV`);
        
        try {
          // Insert new data in batches
          const batchSize = 100;
          let insertedCount = 0;
          
          for (let i = 0; i < courses.length; i += batchSize) {
            const batch = courses.slice(i, i + batchSize);
            
            const insertQuery = `
              INSERT INTO courses (
                college_name, latitude, longitude, course_name, 
                degree_level, riasec_trait, potential_professions,
                college_rating_placeholder, course_rating_placeholder
              ) VALUES ${batch.map((_, index) => `($${index * 9 + 1}, $${index * 9 + 2}, $${index * 9 + 3}, $${index * 9 + 4}, $${index * 9 + 5}, $${index * 9 + 6}, $${index * 9 + 7}, $${index * 9 + 8}, $${index * 9 + 9})`).join(', ')}
            `;
            
            const values = batch.flatMap(course => [
              course.college_name,
              course.latitude,
              course.longitude,
              course.course_name,
              course.degree_level,
              course.riasec_trait,
              course.potential_professions,
              course.college_rating_placeholder,
              course.course_rating_placeholder
            ]);
            
            await db.query(insertQuery, values);
            insertedCount += batch.length;
            console.log(`📥 Inserted ${insertedCount}/${courses.length} courses`);
          }
          
          console.log('✅ Data migration completed successfully');
          resolve(insertedCount);
        } catch (error) {
          console.error('❌ Error inserting data:', error);
          reject(error);
        }
      })
      .on('error', reject);
  });
}

/**
 * Create indexes for better performance
 */
async function createIndexes() {
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_courses_riasec_trait ON courses(riasec_trait);',
    'CREATE INDEX IF NOT EXISTS idx_courses_college_name ON courses(college_name);',
    'CREATE INDEX IF NOT EXISTS idx_courses_degree_level ON courses(degree_level);',
    'CREATE INDEX IF NOT EXISTS idx_courses_location ON courses(latitude, longitude);'
  ];

  try {
    for (const indexQuery of indexes) {
      await db.query(indexQuery);
    }
    console.log('✅ Database indexes created successfully');
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
    throw error;
  }
}

/**
 * Main migration function
 */
async function migrate() {
  console.log('🚀 Starting database migration...');
  
  try {
    // Test database connection
    const isConnected = await db.testConnection();
    if (!isConnected) {
      throw new Error('Failed to connect to database');
    }
    
    // Create table
    await createTable();
    
    // Migrate data
    const insertedCount = await migrateData();
    
    // Create indexes
    await createIndexes();
    
    // Show final stats
    const statsQuery = `
      SELECT 
        COUNT(*) as total_courses,
        COUNT(DISTINCT college_name) as total_colleges,
        COUNT(DISTINCT riasec_trait) as total_traits
      FROM courses
    `;
    
    const stats = await db.query(statsQuery);
    
    console.log('\n📈 Migration Summary:');
    console.log(`   Total courses: ${stats.rows[0].total_courses}`);
    console.log(`   Total colleges: ${stats.rows[0].total_colleges}`);
    console.log(`   Total RIASEC traits: ${stats.rows[0].total_traits}`);
    console.log('\n✅ Migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

// Run migration if called directly
if (require.main === module) {
  migrate();
}

module.exports = { migrate, createTable, migrateData, createIndexes };
