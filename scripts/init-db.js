const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// Database file path
const dbPath = path.join(process.cwd(), 'school.db');

// SQL scripts paths
const createTablesPath = path.join(__dirname, '01-create-tables.sql');
const seedDataPath = path.join(__dirname, '02-seed-data.sql');

console.log('Initializing database...');

try {
  // Create database connection
  const db = new Database(dbPath);
  
  // Enable foreign keys
  db.pragma('foreign_keys = ON');
  
  // Read and execute create tables script
  console.log('Creating tables...');
  const createTablesSQL = fs.readFileSync(createTablesPath, 'utf8');
  db.exec(createTablesSQL);
  
  // Read and execute seed data script
  console.log('Seeding data...');
  const seedDataSQL = fs.readFileSync(seedDataPath, 'utf8');
  db.exec(seedDataSQL);
  
  // Verify admin user exists
  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get('admin');
  if (admin) {
    console.log('✅ Database initialized successfully!');
    console.log('✅ Admin user created: username=admin, password=admin123');
  } else {
    console.log('❌ Failed to create admin user');
  }
  
  // Close database connection
  db.close();
  
} catch (error) {
  console.error('❌ Database initialization failed:', error.message);
  process.exit(1);
}
