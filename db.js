const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'society.db');
const db = new sqlite3.Database(dbPath);

// Initialize database schema
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Admin users table
      db.run(`
        CREATE TABLE IF NOT EXISTS admin_users (
          id INTEGER PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          name TEXT,
          role TEXT DEFAULT 'editor',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Pages table
      db.run(`
        CREATE TABLE IF NOT EXISTS pages (
          id INTEGER PRIMARY KEY,
          title TEXT NOT NULL,
          slug TEXT UNIQUE NOT NULL,
          content TEXT,
          meta_description TEXT,
          display_order INTEGER,
          published INTEGER DEFAULT 1,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Events table
      db.run(`
        CREATE TABLE IF NOT EXISTS events (
          id INTEGER PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT,
          start_date TEXT NOT NULL,
          start_time TEXT,
          end_date TEXT,
          end_time TEXT,
          location TEXT,
          address TEXT,
          city TEXT DEFAULT 'Nelson',
          province TEXT DEFAULT 'BC',
          capacity INTEGER,
          registration_open INTEGER DEFAULT 1,
          registration_url TEXT,
          featured_image TEXT,
          event_type TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Gallery table
      db.run(`
        CREATE TABLE IF NOT EXISTS gallery (
          id INTEGER PRIMARY KEY,
          title TEXT,
          description TEXT,
          image_path TEXT NOT NULL,
          event_id INTEGER,
          category TEXT,
          display_order INTEGER,
          uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
        )
      `);

      // Members table
      db.run(`
        CREATE TABLE IF NOT EXISTS members (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT,
          phone TEXT,
          role TEXT,
          bio TEXT,
          avatar_path TEXT,
          display_public INTEGER DEFAULT 1,
          joined_date TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Announcements table
      db.run(`
        CREATE TABLE IF NOT EXISTS announcements (
          id INTEGER PRIMARY KEY,
          title TEXT NOT NULL,
          content TEXT,
          icon TEXT,
          importance TEXT DEFAULT 'normal',
          published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          expires_at TIMESTAMP,
          display_order INTEGER
        )
      `);

      // Newsletter subscribers table
      db.run(`
        CREATE TABLE IF NOT EXISTS newsletter_subscribers (
          id INTEGER PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT,
          subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          unsubscribed_at TIMESTAMP
        )
      `);

      // Resources table
      db.run(`
        CREATE TABLE IF NOT EXISTS resources (
          id INTEGER PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT,
          url TEXT,
          file_path TEXT,
          resource_type TEXT,
          category TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Contacts table
      db.run(`
        CREATE TABLE IF NOT EXISTS contacts (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT,
          phone TEXT,
          subject TEXT,
          message TEXT,
          status TEXT DEFAULT 'new',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) reject(err);
        else resolve();
      });

      // Create indexes for better performance
      db.run(`CREATE INDEX IF NOT EXISTS idx_events_start_date ON events(start_date)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_events_published ON events(registration_open)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_pages_slug ON pages(slug)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_members_role ON members(role)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_gallery_category ON gallery(category)`);
    });
  });
}

module.exports = { db, initializeDatabase };
