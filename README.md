# 🍄 Kootenay Mycological Society Website

A self-managed website platform for the Kootenay Mycological Society, built with Node.js, Express, SQLite, and Vanilla JavaScript.

## Quick Start

### Prerequisites
- Node.js 14+ installed
- npm installed

### Installation

1. Install dependencies:
```bash
npm install
```

2. Seed the database with demo data:
```bash
npm run seed
```

3. Start the server:
```bash
npm start
```

4. Open your browser and visit:
- **Public Site**: http://localhost:3001
- **Admin Panel**: http://localhost:3001?admin

### Default Admin Credentials
- **Email**: admin@kootenay.ca
- **Password**: admin123

⚠️ **Change these credentials in production!**

---

## Features

### Public Pages

1. **Home** - Featured announcements, upcoming events, newsletter signup
2. **Festival** - Main festival page with details and registration info
3. **Events Calendar** - Full event listing with dates and details
4. **Members** - Directory of society members and volunteers
5. **Gallery** - Photo gallery organized by category
6. **Resources** - Educational guides on identification, cultivation, foraging
7. **Contact** - Contact form for inquiries

### Admin Dashboard

The admin panel allows non-technical staff to manage all content:

- **📊 Dashboard** - Quick stats and recent messages
- **📅 Events** - Create, edit, and delete events
- **📄 Pages** - Edit static pages (About, Contact, Festival)
- **👥 Members** - Manage member profiles
- **📸 Gallery** - Upload and organize photos
- **📢 Announcements** - Post urgent updates and news
- **📚 Resources** - Manage educational resources
- **💬 Messages** - View and manage contact form submissions

---

## Project Structure

```
mycology/
├── server.js           # Express server with all API endpoints
├── db.js               # SQLite database schema initialization
├── seed.js             # Demo data seeder
├── package.json        # Dependencies
├── society.db          # SQLite database file (created on first run)
├── public/
│   └── index.html      # Single-page app (public + admin)
├── uploads/            # User-uploaded images
└── README.md           # This file
```

---

## Architecture

### Backend (server.js)
- **Express.js** - Lightweight HTTP server
- **SQLite3** - File-based database
- **JWT** - Token-based admin authentication
- **Multer** - File upload handling
- **bcryptjs** - Password hashing

### Frontend (public/index.html)
- **Vanilla JavaScript** - No framework dependencies
- **Tailwind CSS** - Utility-first styling (CDN)
- **LocalStorage** - Client-side token management
- **Single-Page App** - Smooth navigation without page reloads

### Database
- 9 tables: admin_users, pages, events, gallery, members, announcements, newsletter_subscribers, resources, contacts
- Indexed for optimal performance
- File-based storage (portable, no server needed)

---

## API Endpoints

### Public Routes

```
GET  /api/events                    # Get all events
GET  /api/events/:id                # Get single event
GET  /api/members                   # Get all public members
GET  /api/gallery                   # Get gallery images
GET  /api/gallery?category=X        # Filter gallery by category
GET  /api/announcements             # Get active announcements
GET  /api/resources                 # Get educational resources
GET  /api/resources?category=X      # Filter resources by category
GET  /api/pages/:slug               # Get dynamic page (about, contact, etc)
POST /api/contact                   # Submit contact form
POST /api/subscribe                 # Newsletter signup
```

### Admin Routes (Requires JWT Token)

```
POST /api/admin/login               # Admin login
GET  /api/admin/dashboard           # Dashboard stats

# Events
GET    /api/admin/events
POST   /api/admin/events
PUT    /api/admin/events/:id
DELETE /api/admin/events/:id

# Pages
GET    /api/admin/pages
POST   /api/admin/pages
PUT    /api/admin/pages/:id
DELETE /api/admin/pages/:id

# Gallery
POST   /api/admin/upload            # File upload
POST   /api/admin/gallery           # Add to gallery
GET    /api/admin/gallery
DELETE /api/admin/gallery/:id

# Members
GET    /api/admin/members
POST   /api/admin/members
PUT    /api/admin/members/:id
DELETE /api/admin/members/:id

# Announcements
GET    /api/admin/announcements
POST   /api/admin/announcements
PUT    /api/admin/announcements/:id
DELETE /api/admin/announcements/:id

# Resources
GET    /api/admin/resources
POST   /api/admin/resources
PUT    /api/admin/resources/:id
DELETE /api/admin/resources/:id

# Messages
GET    /api/admin/messages
PUT    /api/admin/messages/:id      # Mark as read/replied
```

---

## Database Schema

### admin_users
```sql
id INTEGER PRIMARY KEY
email TEXT UNIQUE NOT NULL
password_hash TEXT NOT NULL
name TEXT
role TEXT (editor, admin)
created_at TIMESTAMP
```

### events
```sql
id INTEGER PRIMARY KEY
title TEXT NOT NULL
description TEXT
start_date TEXT (YYYY-MM-DD)
start_time TEXT (HH:MM)
end_date TEXT
end_time TEXT
location TEXT
address TEXT
city TEXT
province TEXT
capacity INTEGER
registration_open BOOLEAN
registration_url TEXT
event_type TEXT (festival, workshop, foray, talk)
created_at TIMESTAMP
updated_at TIMESTAMP
```

### gallery
```sql
id INTEGER PRIMARY KEY
title TEXT
description TEXT
image_path TEXT NOT NULL
event_id INTEGER (foreign key)
category TEXT
display_order INTEGER
uploaded_at TIMESTAMP
```

### members
```sql
id INTEGER PRIMARY KEY
name TEXT NOT NULL
email TEXT
phone TEXT
role TEXT
bio TEXT
avatar_path TEXT
display_public BOOLEAN
joined_date TEXT
created_at TIMESTAMP
```

### announcements
```sql
id INTEGER PRIMARY KEY
title TEXT NOT NULL
content TEXT
icon TEXT (emoji)
importance TEXT (normal, important, urgent)
published_at TIMESTAMP
expires_at TIMESTAMP
display_order INTEGER
```

### newsletter_subscribers
```sql
id INTEGER PRIMARY KEY
email TEXT UNIQUE NOT NULL
name TEXT
subscribed_at TIMESTAMP
unsubscribed_at TIMESTAMP
```

### resources
```sql
id INTEGER PRIMARY KEY
title TEXT NOT NULL
description TEXT
url TEXT
file_path TEXT
resource_type TEXT (guide, article, document, link)
category TEXT
created_at TIMESTAMP
```

### contacts
```sql
id INTEGER PRIMARY KEY
name TEXT NOT NULL
email TEXT
phone TEXT
subject TEXT
message TEXT
status TEXT (new, read, replied)
created_at TIMESTAMP
```

### pages
```sql
id INTEGER PRIMARY KEY
title TEXT NOT NULL
slug TEXT UNIQUE NOT NULL
content TEXT
meta_description TEXT
display_order INTEGER
published BOOLEAN
created_at TIMESTAMP
updated_at TIMESTAMP
```

---

## Styling

The website uses **Tailwind CSS** for styling via CDN. No build process needed!

**Color Scheme:**
- Primary: Forest Green (`green-800`, `green-900`)
- Background: Cream (`amber-50`)
- Accent: Mushroom Brown (`amber-900`)
- Highlight: Gold (`amber-600`)

All components are mobile-responsive and follow accessibility best practices.

---

## Security Notes

- 🔒 Admin credentials are JWT-based with 7-day expiration
- 📝 Passwords are hashed with bcryptjs (10 rounds)
- 🛡️ All admin endpoints require valid JWT token
- 📤 File uploads are size-limited (10MB)
- ⚠️ Change the JWT_SECRET in production!

---

## Deployment

### Option 1: VPS (DigitalOcean, Linode, Vultr, etc)
1. SSH into server
2. Clone repo: `git clone <repo-url>`
3. `npm install`
4. `npm run seed`
5. Use PM2 to keep running: `pm2 start server.js --name "kootenay-myco"`
6. Setup reverse proxy (nginx) to port 3001

### Option 2: Heroku
```bash
heroku create kootenay-myco
git push heroku main
heroku run npm run seed
```

### Option 3: Self-Hosted (Shared Hosting)
- Use Node.js support or containerized option
- Ensure SQLite file is writable
- Set up reverse proxy for HTTP/HTTPS

---

## Maintenance

### Backup Database
```bash
cp society.db society.db.backup
```

### Clear Newsletter Subscribers
```bash
# Use admin panel or SQL:
sqlite3 society.db "DELETE FROM newsletter_subscribers WHERE 1=1"
```

### Add New Admin User
```bash
node -e "
const bcrypt = require('bcryptjs');
const { db } = require('./db');
const hash = bcrypt.hashSync('newpassword', 10);
db.run('INSERT INTO admin_users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
  ['newemail@kootenay.ca', hash, 'New Admin', 'admin']);
"
```

---

## Future Enhancements

- Email notifications for admins
- Newsletter email sending
- Event registration system
- Member payment integration
- Blog/news section
- Advanced search
- Species identification tool
- Forum/discussion board
- Social media integration
- Event ticketing

---

## Support

For issues or questions:
1. Check the API endpoints documentation above
2. Review the database schema
3. Check browser console for errors
4. Verify server is running: `curl http://localhost:3001/api/events`

---

## License

Built for the Kootenay Mycological Society - Nelson, BC
# kootenay-mycology-society
