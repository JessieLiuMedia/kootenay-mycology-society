# 🚀 Getting Started - Kootenay Mycological Society Website

## ✅ What's Been Built

Your complete self-managed website platform is ready to use! Here's what's included:

### Core Files Created:
- ✅ **server.js** (20 KB) - Express backend with 26+ API endpoints
- ✅ **db.js** (4.6 KB) - SQLite database schema
- ✅ **public/index.html** (42 KB) - Single-page app (public + admin)
- ✅ **seed.js** (8.9 KB) - Demo data initialization
- ✅ **package.json** - All dependencies configured
- ✅ **society.db** (80 KB) - Database with demo data
- ✅ **README.md** - Complete documentation

### Database:
- ✅ 9 tables: events, gallery, members, announcements, pages, resources, newsletter_subscribers, contacts, admin_users
- ✅ Pre-populated with demo data
- ✅ Indexes for optimal performance

### Server Status:
- ✅ Running on **http://localhost:3001**
- ✅ Database initialized and seeded
- ✅ All API endpoints operational

---

## 🎯 Start Here

The server is already running! Open your browser:

### Public Website
**URL:** http://localhost:3001

Features:
- 🏠 Home page with announcements and upcoming events
- 🎉 Festival page with details
- 📅 Events calendar
- 👥 Members directory
- 📸 Gallery viewer
- 📚 Educational resources
- 📬 Contact form
- 📧 Newsletter signup

### Admin Dashboard
**URL:** http://localhost:3001?admin

**Login Credentials:**
- Email: `admin@kootenay.ca`
- Password: `admin123`

Features:
- 📊 Dashboard with stats
- 📅 Event management
- 👥 Member management
- 📸 Gallery upload
- 📢 Announcements
- 📚 Resources
- 💬 Message inbox
- 📄 Page editing

---

## 📋 How to Use

### 1. View Public Site
1. Go to http://localhost:3001
2. Browse all public pages
3. Try the contact form
4. Subscribe to newsletter

### 2. Access Admin Panel
1. Click "Admin" button (top right)
2. Login with credentials above
3. Explore dashboard
4. Try managing content

### 3. Next Steps

To keep the server running in the future:
```bash
cd /home/jl/mycology
npm start
```

To stop the server:
- Press Ctrl+C in the terminal

To restart with fresh data:
```bash
rm society.db
npm run seed
npm start
```

---

## 🎨 Customization

### Change Admin Credentials
Edit the seed.js file to set new admin credentials before seeding.

### Customize Content
All content can be edited through the admin panel:
- Edit pages (About, Contact, Festival)
- Add/remove events
- Upload gallery photos
- Post announcements
- Manage members

### Styling
The site uses Tailwind CSS (CDN). To customize:
- Edit colors in `public/index.html` (search for `bg-green-900`, `amber-50`, etc.)
- Mobile-responsive by default
- No build process needed

---

## 📂 Project Structure

```
/home/jl/mycology/
├── server.js              # Express app with all routes
├── db.js                  # Database schema
├── seed.js                # Demo data
├── package.json           # Dependencies
├── society.db             # SQLite database
├── public/
│   └── index.html         # Single-page app
├── uploads/               # User-uploaded images
└── README.md              # Full documentation
```

---

## 🔑 Key Features

✅ **No Framework Complexity** - Single HTML file, vanilla JavaScript
✅ **File-Based Database** - SQLite, no server setup needed
✅ **Responsive Design** - Works on phones, tablets, desktops
✅ **Easy Content Management** - Non-technical admins can edit everything
✅ **Image Upload** - Built-in gallery management
✅ **Newsletter** - Collect subscriber emails
✅ **Contact Form** - Manage inquiries
✅ **JWT Authentication** - Secure admin access
✅ **Mobile-First** - Beautiful on all devices

---

## 🐛 Troubleshooting

### Server won't start?
```bash
# Check if port 3001 is in use
lsof -i :3001
# Kill process if needed
kill -9 <PID>
```

### Admin login fails?
1. Verify database was seeded: `ls -la society.db`
2. Re-seed: `npm run seed`
3. Check credentials: `admin@kootenay.ca` / `admin123`

### Images won't upload?
1. Check `/uploads` directory exists: `ls uploads/`
2. Verify permissions: `chmod 777 uploads/`

### Database errors?
1. Delete corrupted database: `rm society.db`
2. Re-seed: `npm run seed`
3. Restart server: `npm start`

---

## 📚 API Examples

### Get All Events
```bash
curl http://localhost:3001/api/events
```

### Get Members
```bash
curl http://localhost:3001/api/members
```

### Submit Contact Form
```bash
curl -X POST http://localhost:3001/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","subject":"Hello","message":"Hi there"}'
```

### Admin Login
```bash
curl -X POST http://localhost:3001/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@kootenay.ca","password":"admin123"}'
```

Full API documentation is in README.md

---

## 🚀 Production Deployment

When ready to deploy:

1. **Change admin password** in seed.js
2. **Change JWT_SECRET** in server.js (line 15)
3. **Configure SSL/HTTPS** via reverse proxy
4. **Use PM2** to keep server running
5. **Setup backups** for society.db

See README.md for full deployment guides.

---

## ✨ What's Next?

Now that the website is built:
1. Test all features thoroughly
2. Customize content for your needs
3. Add real images to gallery
4. Update event dates
5. Add your team members
6. Deploy when ready

---

**Questions?** Check the full README.md for detailed API documentation and advanced topics.

Happy mushroom surfing! 🍄
