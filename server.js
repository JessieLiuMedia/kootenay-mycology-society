const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db, initializeDatabase } = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

// Initialize database on startup
initializeDatabase().then(() => {
  console.log('Database initialized');
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

// Helper function to run database queries
function dbRun(query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function dbAll(query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function dbGet(query, params = []) {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// Authentication middleware
function verifyToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.user = decoded;
    next();
  });
}

// ===== PUBLIC ROUTES =====

// Homepage
app.get('/', async (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get all events
app.get('/api/events', async (req, res) => {
  try {
    const events = await dbAll('SELECT * FROM events ORDER BY start_date ASC');
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single event
app.get('/api/events/:id', async (req, res) => {
  try {
    const event = await dbGet('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all members
app.get('/api/members', async (req, res) => {
  try {
    const members = await dbAll('SELECT * FROM members WHERE display_public = 1 ORDER BY role DESC, name ASC');
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all gallery images
app.get('/api/gallery', async (req, res) => {
  try {
    const category = req.query.category;
    let query = 'SELECT * FROM gallery ORDER BY display_order ASC, uploaded_at DESC';
    let params = [];
    
    if (category) {
      query = 'SELECT * FROM gallery WHERE category = ? ORDER BY display_order ASC, uploaded_at DESC';
      params = [category];
    }
    
    const images = await dbAll(query, params);
    res.json(images);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get gallery categories
app.get('/api/gallery/categories', async (req, res) => {
  try {
    const categories = await dbAll('SELECT DISTINCT category FROM gallery WHERE category IS NOT NULL');
    res.json(categories.map(c => c.category));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all announcements
app.get('/api/announcements', async (req, res) => {
  try {
    const announcements = await dbAll('SELECT * FROM announcements WHERE expires_at IS NULL OR expires_at > datetime("now") ORDER BY display_order ASC');
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all resources
app.get('/api/resources', async (req, res) => {
  try {
    const category = req.query.category;
    let query = 'SELECT * FROM resources ORDER BY category ASC, created_at DESC';
    let params = [];
    
    if (category) {
      query = 'SELECT * FROM resources WHERE category = ? ORDER BY created_at DESC';
      params = [category];
    }
    
    const resources = await dbAll(query, params);
    res.json(resources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get resource categories
app.get('/api/resources/categories', async (req, res) => {
  try {
    const categories = await dbAll('SELECT DISTINCT category FROM resources WHERE category IS NOT NULL');
    res.json(categories.map(c => c.category));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get dynamic page
app.get('/api/pages/:slug', async (req, res) => {
  try {
    const page = await dbGet('SELECT * FROM pages WHERE slug = ? AND published = 1', [req.params.slug]);
    if (!page) return res.status(404).json({ error: 'Page not found' });
    res.json(page);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Contact form submission
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    await dbRun(
      'INSERT INTO contacts (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
      [name, email, phone, subject, message]
    );
    res.json({ success: true, message: 'Message received' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Newsletter subscription
app.post('/api/subscribe', async (req, res) => {
  try {
    const { email, name } = req.body;
    await dbRun(
      'INSERT OR IGNORE INTO newsletter_subscribers (email, name) VALUES (?, ?)',
      [email, name]
    );
    res.json({ success: true, message: 'Subscribed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== ADMIN ROUTES =====

// Admin login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await dbGet('SELECT * FROM admin_users WHERE email = ?', [email]);
    
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin dashboard data
app.get('/api/admin/dashboard', verifyToken, async (req, res) => {
  try {
    const eventsCount = await dbGet('SELECT COUNT(*) as count FROM events');
    const membersCount = await dbGet('SELECT COUNT(*) as count FROM members');
    const subscribersCount = await dbGet('SELECT COUNT(*) as count FROM newsletter_subscribers WHERE unsubscribed_at IS NULL');
    const messagesCount = await dbGet('SELECT COUNT(*) as count FROM contacts WHERE status = "new"');
    const recentMessages = await dbAll('SELECT * FROM contacts ORDER BY created_at DESC LIMIT 5');

    res.json({
      stats: {
        events: eventsCount.count,
        members: membersCount.count,
        subscribers: subscribersCount.count,
        newMessages: messagesCount.count
      },
      recentMessages
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all events (admin)
app.get('/api/admin/events', verifyToken, async (req, res) => {
  try {
    const events = await dbAll('SELECT * FROM events ORDER BY start_date DESC');
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create event
app.post('/api/admin/events', verifyToken, async (req, res) => {
  try {
    const { title, description, start_date, start_time, end_date, end_time, location, address, city, province, capacity, registration_open, registration_url, event_type } = req.body;
    const result = await dbRun(
      `INSERT INTO events (title, description, start_date, start_time, end_date, end_time, location, address, city, province, capacity, registration_open, registration_url, event_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, start_date, start_time, end_date, end_time, location, address, city, province, capacity, registration_open, registration_url, event_type]
    );
    res.json({ id: result.id, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update event
app.put('/api/admin/events/:id', verifyToken, async (req, res) => {
  try {
    const { title, description, start_date, start_time, end_date, end_time, location, address, city, province, capacity, registration_open, registration_url, event_type } = req.body;
    await dbRun(
      `UPDATE events SET title=?, description=?, start_date=?, start_time=?, end_date=?, end_time=?, location=?, address=?, city=?, province=?, capacity=?, registration_open=?, registration_url=?, event_type=?, updated_at=datetime('now')
       WHERE id=?`,
      [title, description, start_date, start_time, end_date, end_time, location, address, city, province, capacity, registration_open, registration_url, event_type, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete event
app.delete('/api/admin/events/:id', verifyToken, async (req, res) => {
  try {
    await dbRun('DELETE FROM events WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all pages (admin)
app.get('/api/admin/pages', verifyToken, async (req, res) => {
  try {
    const pages = await dbAll('SELECT * FROM pages ORDER BY display_order ASC');
    res.json(pages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create page
app.post('/api/admin/pages', verifyToken, async (req, res) => {
  try {
    const { title, slug, content, meta_description, published } = req.body;
    const result = await dbRun(
      'INSERT INTO pages (title, slug, content, meta_description, published) VALUES (?, ?, ?, ?, ?)',
      [title, slug, content, meta_description, published ? 1 : 0]
    );
    res.json({ id: result.id, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update page
app.put('/api/admin/pages/:id', verifyToken, async (req, res) => {
  try {
    const { title, slug, content, meta_description, published } = req.body;
    await dbRun(
      'UPDATE pages SET title=?, slug=?, content=?, meta_description=?, published=?, updated_at=datetime("now") WHERE id=?',
      [title, slug, content, meta_description, published ? 1 : 0, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete page
app.delete('/api/admin/pages/:id', verifyToken, async (req, res) => {
  try {
    await dbRun('DELETE FROM pages WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// File upload
app.post('/api/admin/upload', verifyToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({ 
      success: true, 
      filename: req.file.filename, 
      path: `/uploads/${req.file.filename}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add to gallery
app.post('/api/admin/gallery', verifyToken, async (req, res) => {
  try {
    const { title, description, image_path, category, event_id } = req.body;
    const result = await dbRun(
      'INSERT INTO gallery (title, description, image_path, category, event_id) VALUES (?, ?, ?, ?, ?)',
      [title, description, image_path, category, event_id || null]
    );
    res.json({ id: result.id, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all gallery (admin)
app.get('/api/admin/gallery', verifyToken, async (req, res) => {
  try {
    const images = await dbAll('SELECT * FROM gallery ORDER BY uploaded_at DESC');
    res.json(images);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete gallery image
app.delete('/api/admin/gallery/:id', verifyToken, async (req, res) => {
  try {
    const image = await dbGet('SELECT image_path FROM gallery WHERE id=?', [req.params.id]);
    if (image && image.image_path) {
      const filePath = path.join(__dirname, image.image_path);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await dbRun('DELETE FROM gallery WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all members (admin)
app.get('/api/admin/members', verifyToken, async (req, res) => {
  try {
    const members = await dbAll('SELECT * FROM members ORDER BY role DESC, name ASC');
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create member
app.post('/api/admin/members', verifyToken, async (req, res) => {
  try {
    const { name, email, phone, role, bio, avatar_path, display_public, joined_date } = req.body;
    const result = await dbRun(
      'INSERT INTO members (name, email, phone, role, bio, avatar_path, display_public, joined_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, email, phone, role, bio, avatar_path, display_public ? 1 : 0, joined_date]
    );
    res.json({ id: result.id, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update member
app.put('/api/admin/members/:id', verifyToken, async (req, res) => {
  try {
    const { name, email, phone, role, bio, avatar_path, display_public, joined_date } = req.body;
    await dbRun(
      'UPDATE members SET name=?, email=?, phone=?, role=?, bio=?, avatar_path=?, display_public=?, joined_date=? WHERE id=?',
      [name, email, phone, role, bio, avatar_path, display_public ? 1 : 0, joined_date, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete member
app.delete('/api/admin/members/:id', verifyToken, async (req, res) => {
  try {
    await dbRun('DELETE FROM members WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get announcements (admin)
app.get('/api/admin/announcements', verifyToken, async (req, res) => {
  try {
    const announcements = await dbAll('SELECT * FROM announcements ORDER BY display_order ASC');
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create announcement
app.post('/api/admin/announcements', verifyToken, async (req, res) => {
  try {
    const { title, content, icon, importance, expires_at, display_order } = req.body;
    const result = await dbRun(
      'INSERT INTO announcements (title, content, icon, importance, expires_at, display_order) VALUES (?, ?, ?, ?, ?, ?)',
      [title, content, icon, importance, expires_at || null, display_order]
    );
    res.json({ id: result.id, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update announcement
app.put('/api/admin/announcements/:id', verifyToken, async (req, res) => {
  try {
    const { title, content, icon, importance, expires_at, display_order } = req.body;
    await dbRun(
      'UPDATE announcements SET title=?, content=?, icon=?, importance=?, expires_at=?, display_order=? WHERE id=?',
      [title, content, icon, importance, expires_at || null, display_order, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete announcement
app.delete('/api/admin/announcements/:id', verifyToken, async (req, res) => {
  try {
    await dbRun('DELETE FROM announcements WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get messages (admin)
app.get('/api/admin/messages', verifyToken, async (req, res) => {
  try {
    const messages = await dbAll('SELECT * FROM contacts ORDER BY created_at DESC');
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update message status
app.put('/api/admin/messages/:id', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    await dbRun('UPDATE contacts SET status=? WHERE id=?', [status, req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get resources (admin)
app.get('/api/admin/resources', verifyToken, async (req, res) => {
  try {
    const resources = await dbAll('SELECT * FROM resources ORDER BY category ASC, created_at DESC');
    res.json(resources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create resource
app.post('/api/admin/resources', verifyToken, async (req, res) => {
  try {
    const { title, description, url, file_path, resource_type, category } = req.body;
    const result = await dbRun(
      'INSERT INTO resources (title, description, url, file_path, resource_type, category) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description, url, file_path, resource_type, category]
    );
    res.json({ id: result.id, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update resource
app.put('/api/admin/resources/:id', verifyToken, async (req, res) => {
  try {
    const { title, description, url, file_path, resource_type, category } = req.body;
    await dbRun(
      'UPDATE resources SET title=?, description=?, url=?, file_path=?, resource_type=?, category=? WHERE id=?',
      [title, description, url, file_path, resource_type, category, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete resource
app.delete('/api/admin/resources/:id', verifyToken, async (req, res) => {
  try {
    await dbRun('DELETE FROM resources WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🍄 Kootenay Mycological Society server running on http://localhost:${PORT}`);
  console.log(`Admin panel: http://localhost:${PORT}?admin`);
  console.log(`Default admin credentials: admin@kootenay.ca / admin123`);
});
