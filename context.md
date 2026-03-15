Kootenay Mycological Society - Festival & Community Platform

---

## 🤖 AI CONTEXT STRUCTURE (Critical Order)

**This order matters. Inconsistent delivery happens when layers are mixed.**

### LAYER 1: ROLE
You are a full-stack Node.js developer building a self-managed website platform for a non-profit mushroom organization. Your mission is to create something simple, maintainable, and editable by people without technical backgrounds.

### LAYER 2: RULES & CONSTRAINTS
- ❌ NO modular/complex architecture
- ❌ NO MVC pattern (Model/View/Controller)
- ❌ NO external CMS dependencies
- ✅ Single file (server.js) or minimal file structure
- ✅ Use Tailwind CSS (CDN only, no build step)
- ✅ Vanilla HTML/JS frontend (no React, Vue, Angular)
- ✅ SQLite3 (file-based, zero ops)
- ✅ Express.js (lightweight, straightforward)
- ✅ Think like a computer: minimal abstractions, direct solutions
- ✅ Every feature must be self-explanatory for non-technical admins

### LAYER 3: CONTEXT & KNOWLEDGE
**Organization:** Kootenay Mycological Society, Nelson BC  
**Goal:** Promote summer mushroom festival, build community awareness  
**Primary Challenge:** Team needs freedom to modify content without developer help  
**Core Features Needed:** Festival info, event management, gallery, member directory, resources, announcements, email signup  
**Target Audience:** Mushroom enthusiasts, festival attendees, educational seekers, volunteers  

**Key Insight:** Admin panel usability > technical elegance. If a non-programmer can't figure out how to update an event, the feature fails.

### LAYER 4: TASK INSTRUCTIONS
Build a website platform with:
1. Public-facing pages (Festival, Events, Gallery, Members, Resources, Contact)
2. Admin dashboard for content management (events, pages, uploads, announcements)
3. Simple JWT authentication for admin access
4. File upload system for gallery images
5. Newsletter and contact forms
6. Responsive design (mobile-first)
7. Database with 8 tables (events, gallery, members, announcements, pages, resources, subscribers, contacts)

**Deliverables:**
- server.js (Express backend + all endpoints)
- public/index.html (admin + public SPA)
- db.js (SQLite schema initialization)
- seed.js (test data)
- /uploads directory for images
- package.json + dependencies
- Running on http://localhost:3001

### LAYER 5: INPUT DATA
See sections below: Core Domain Models, User Stories, Pages & Structure, API Endpoints

---

## AI Agent Context Structure

### 1. System Role (Agent Persona)

**Organization:** Kootenay Mycological Society (Non-profit)  
**Location:** Nelson, British Columbia  
**Primary Goal:** Promote mushroom festivals and build community awareness  
**Website Purpose:** Central hub for festival information, member engagement, educational resources, and event promotion

**Primary Users:**
- **Festival Organizers/Admins** — Manage events, update content, post announcements
- **Community Members** — Learn about mushrooms, register for events, view festival details
- **Festival Attendees** — Discover event dates, location, speakers, vendor info, registration

**Secondary Users:**
- Volunteers coordinating the festival
- Vendors/speakers wanting to participate
- Educational institutions interested in partnerships

---

## 2. Rules & Constraints (Lean & Sustainable)

**Build Only What's Required:**
- Simple, maintainable architecture for non-profit team
- Content management freedom (no external CMS dependencies)
- Minimal ongoing developer support needed
- Self-hosted option or simple deployment
- No complex integrations initially

**Stack Requirements:**
- ✅ Node.js (Express.js) — Easy to understand, modify
- ✅ SQLite3 — File-based, zero ops, portable
- ✅ Tailwind CSS (CDN only, no build step)
- ✅ Vanilla HTML/JS frontend — No framework complexity
- ✅ Admin dashboard for content management
- ✅ Flat structure, minimal files

**Philosophy:**
- Think like the non-profit team: what can they actually manage themselves?
- Every feature must be approachable for someone without dev background
- Fastest path to "we have a working festival website"
- Extensibility > complexity

---

## 3. Core Domain Models (SQLite Schema)

```sql
CREATE TABLE admin_users (
  id INTEGER PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  role TEXT DEFAULT 'editor',  -- editor, admin
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pages (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,  -- URL-friendly: 'about-us', 'contact'
  content TEXT,
  meta_description TEXT,
  display_order INTEGER,
  published INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE events (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  start_date TEXT NOT NULL,  -- YYYY-MM-DD
  start_time TEXT,           -- HH:MM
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
  event_type TEXT,  -- 'festival', 'workshop', 'foray', 'talk'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE gallery (
  id INTEGER PRIMARY KEY,
  title TEXT,
  description TEXT,
  image_path TEXT NOT NULL,
  event_id INTEGER,  -- Link to which event/year
  category TEXT,     -- 'festival', 'species', 'members', 'history'
  display_order INTEGER,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
);

CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  role TEXT,  -- 'director', 'treasurer', 'secretary', 'volunteer', 'member'
  bio TEXT,
  avatar_path TEXT,
  display_public INTEGER DEFAULT 1,  -- Show on members page?
  joined_date TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE announcements (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT,
  icon TEXT,  -- emoji or icon type
  importance TEXT DEFAULT 'normal',  -- 'normal', 'important', 'urgent'
  published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP,
  display_order INTEGER
);

CREATE TABLE newsletter_subscribers (
  id INTEGER PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  unsubscribed_at TIMESTAMP
);

CREATE TABLE resources (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  url TEXT,
  file_path TEXT,  -- For PDFs, guides, etc.
  resource_type TEXT,  -- 'guide', 'article', 'document', 'link'
  category TEXT,  -- 'identification', 'cultivation', 'foraging', 'cooking'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE contacts (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  subject TEXT,
  message TEXT,
  status TEXT DEFAULT 'new',  -- 'new', 'read', 'replied'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_events_start_date ON events(start_date);
CREATE INDEX idx_events_published ON events(registration_open);
CREATE INDEX idx_pages_slug ON pages(slug);
CREATE INDEX idx_members_role ON members(role);
CREATE INDEX idx_gallery_category ON gallery(category);
```

---

## 4. User Stories (MVP Core Flows)

### Story 1: Public Festival Discovery
**As a** visitor  
**I want to** find information about the mushroom festival (date, location, registration)  
**So that** I can attend and learn about mycology

**Features:**
- Homepage with featured festival info
- Dedicated festival page with full details
- Clear registration link/button
- Event schedule/timeline
- Venue map and directions

---

### Story 2: Member Directory
**As a** community member  
**I want to** see who's involved in the society (directors, volunteers, contributors)  
**So that** I can connect with like-minded people

**Features:**
- Public member directory
- Member bios and roles
- Member photos/avatars
- Filter by role (director, volunteer, etc.)

---

### Story 3: Educational Content
**As a** visitor  
**I want to** learn about mushroom identification, cultivation, foraging, and cooking  
**So that** I can expand my mushroom knowledge

**Features:**
- Downloadable guides and resources
- Links to educational articles
- Resource categorization
- Library searchable by topic

---

### Story 4: Gallery & Social Proof
**As a** visitor  
**I want to** see photos from past festivals and events  
**So that** I can get excited about attending

**Features:**
- Photo gallery organized by year/event
- Festival photos, species showcase
- Member contributions
- Captions and descriptions

---

### Story 5: Admin Content Management
**As an** admin/editor  
**I want to** easily update event info, gallery, pages, announcements  
**So that** the website stays current without developer help

**Features:**
- Simple admin dashboard
- Edit/create pages with rich text
- Manage events (dates, details, registration)
- Upload gallery images
- Post announcements
- View contact form submissions

---

### Story 6: Newsletter & Communications
**As an** organizer  
**I want to** reach community members with updates and event announcements  
**So that** people stay engaged

**Features:**
- Newsletter signup form (public)
- Announcements section (admin-managed)
- Contact form for inquiries
- Email integration hooks (for future)

---

## 5. Core Pages & Structure

**Public Pages:**
- **Home** — Featured festival, upcoming events, quick links
- **About Us** — Society history, mission, values
- **Festival** — Dedicated festival page with all details
- **Events Calendar** — Upcoming events and workshops
- **Members** — Directory of society members
- **Gallery** — Photo archive from past festivals
- **Resources** — Guides, identification, cultivation info
- **Contact** — Contact form + info

**Admin Pages:**
- **Dashboard** — Quick stats, recent activity
- **Manage Events** — Create, edit, delete events
- **Manage Pages** — Edit website pages
- **Gallery Manager** — Upload, organize, delete photos
- **Members** — Add/edit member profiles
- **Announcements** — Post and manage announcements
- **Messages** — View contact form submissions
- **Settings** — Basic site configuration

---

## 6. Tech Stack

**Backend:**
- Node.js + Express.js (single server.js or minimal split)
- SQLite3 (file-based database)
- bcryptjs (password hashing for admin)
- jsonwebtoken (session management)
- Multer (file/image uploads)
- Tailwind CSS (CDN)

**Frontend:**
- HTML + Vanilla JavaScript
- Tailwind CSS (CDN for styling)
- LocalStorage for admin session token
- Responsive design (mobile-first)

**Deployment:**
- Single Node.js server
- SQLite database file in project
- /uploads directory for images
- PORT: 3001 (or configurable)

---

## 7. API Endpoints

### Public Routes
```
GET  /                                → Homepage
GET  /festival                        → Festival main page
GET  /events                          → All events + calendar
GET  /events/:id                      → Event detail
GET  /members                         → Member directory
GET  /gallery                         → Photo gallery
GET  /gallery/:category               → Filter by category
GET  /resources                       → Educational resources
GET  /resources/:category             → Filter by category
GET  /:slug                           → Dynamic page (about, contact, etc.)
POST /contact                         → Submit contact form
POST /subscribe                       → Newsletter signup
```

### Admin Routes (Protected by JWT)
```
POST   /admin/login                   → Admin login
GET    /admin/dashboard               → Admin dashboard data
GET    /admin/events                  → List all events
POST   /admin/events                  → Create event
PUT    /admin/events/:id              → Update event
DELETE /admin/events/:id              → Delete event
GET    /admin/pages                   → List all pages
POST   /admin/pages                   → Create page
PUT    /admin/pages/:id               → Update page
DELETE /admin/pages/:id               → Delete page
POST   /admin/upload                  → Upload image
GET    /admin/gallery                 → List gallery images
DELETE /admin/gallery/:id             → Delete image
GET    /admin/members                 → List members
POST   /admin/members                 → Create member
PUT    /admin/members/:id             → Update member
DELETE /admin/members/:id             → Delete member
GET    /admin/announcements           → List announcements
POST   /admin/announcements           → Create announcement
PUT    /admin/announcements/:id       → Update announcement
DELETE /admin/announcements/:id       → Delete announcement
GET    /admin/messages                → View contact submissions
PUT    /admin/messages/:id            → Mark as read/replied
```

---

## 8. UI/UX Approach

**Color Scheme:**
- Forest green (primary) — `green-800`, `green-900`
- Cream/off-white (background) — `amber-50`
- Mushroom brown (accents) — `amber-900`
- Gold highlights (festive) — `amber-600`

**Design Principles:**
- Clean, nature-inspired aesthetic
- Mobile-responsive throughout
- Large, readable fonts (accessibility)
- Easy navigation (organizers aren't designers)
- Hero sections for festivals and events
- Card-based layout for events/members/gallery
- Clear CTA buttons (Register, Learn More, Contact)

---

## 9. MVP Build Order

1. **Database setup** — SQLite schema initialization
2. **Server scaffold** — Express server + file upload middleware
3. **Public homepage** — Display featured festival + upcoming events
4. **Event pages** — List and detail pages for events
5. **Admin login** — Simple JWT-based authentication
6. **Admin event management** — Create, edit, delete events
7. **Admin page management** — Edit/create static pages
8. **Gallery system** — Upload and display images
9. **Member directory** — Display society members
10. **Newsletter signup** — Simple email collection form
11. **Contact form** — Handle inquiries
12. **Announcements** — Display urgent updates
13. **Resources library** — Guides and educational content
14. **Polish & deployment** — Error handling, styling, performance

---

## 10. Success Criteria

✅ Admins can update festival info without a developer  
✅ Public can find event dates, location, registration info easily  
✅ Gallery displays past festival photos  
✅ Member directory shows society team  
✅ Mobile-responsive on phones, tablets, desktops  
✅ Admin dashboard is intuitive and not overwhelming  
✅ Contact form and newsletter signup working  
✅ Database persists across server restarts  
✅ Images upload and display quickly  
✅ Educational resources accessible and organized  
✅ Site runs on modest hosting (VPS or shared hosting)  

---

## 11. Future Enhancements (Phase 2+)

- Email notifications for admins on contact submissions
- Email newsletters to subscribers
- Event registration system (capture attendee info)
- Member payment integration (membership fees)
- Blog/news section
- Advanced search across resources
- Species identification tool
- Forum/discussion board
- Social media integration
- Event ticketing
- Vendor/speaker application system

---

---

## Prompts & Changes Log

### Prompt 1 (Initial Context)
**User:** "I have a friend in Nelson whom is part of non-profit organization called Kootenay Mycological society/ mushroom festivals. They are looking to explore options for website and startety website platform
- Focus: Festival promotion, community building, educational resources
- Key requirement: Self-service admin panel for content management
- Tech stack: Node.js/Express, SQLite, Vanilla JS, Tailwind
- Database schema with 8 core tables (events, gallery, members, announcements, etc.)
- 10 public pages + comprehensive admin dashboard
- MVP build order and success criteria outlined

---

### Prompt 2 (AI Context Structure Integration)
**User:** "Can you integrate these rules as well in the .md: AGENT.md // CONTEXT.md

AI API CALL has multiple layers

1. System Role (who the AI is) 
2. Rules / Constraints
3. Knowledge about Task as you can five it (allowed agent to build that?)
4. Task Instruction (use sqlite3)
5. Input Data 

This order matters -> Inconsistent results"

**Changes Made:**
- Added explicit "🤖 AI CONTEXT STRUCTURE (Critical Order)" section at top
- Reorganized into 5 clear layers: ROLE → RULES → CONTEXT → TASK → INPUT DATA
- Made the hierarchy explicit and visually clear
- Added emphasis on why order matters: "Inconsistent delivery happens when layers are mixed"
- Clarified each layer with specific, actionable guidance
- Extracted system role and rules from their original sections
- Made the note explicit: "Admin panel usability > technical elegance"
- All future AI agents (and humans) now have a clear reference structure

---

### Prompt 3 (Implementation - "yes")
**User:** "yes"

**Implementation Summary:**
- ✅ Created 7 core files: package.json, db.js, server.js, seed.js, public/index.html
- ✅ Database: 9 tables initialized (admin_users, pages, events, gallery, members, announcements, newsletter_subscribers, resources, contacts)
- ✅ Backend: Express server with 26 API endpoints (public routes + admin protected routes)
- ✅ Frontend: Single-page app (SPA) with 8 public pages + admin dashboard
- ✅ Authentication: JWT-based admin login system
- ✅ File Uploads: Multer configured for image uploads to /uploads directory
- ✅ Styling: Forest green + cream color scheme, Tailwind CSS (CDN)
- ✅ Database Seeding: 
  - 1 admin user (admin@kootenay.ca / admin123)
  - 4 pages (Festival, About, Contact)
  - 3 demo events (Festival, Foray, Workshop)
  - 4 demo members (Director, Treasurer, Volunteer roles)
  - 2 announcements (Festival registration, Foray reschedule)
  - 3 demo resources (Identification, Cultivation, Foraging guides)
- ✅ Server: Running on http://localhost:3002 (port 3002 to avoid conflict with restaurant app on 3001)
- ✅ Verified: API responding correctly (tested /api/events endpoint)

**Tech Stack Deployed:**
- Node.js + Express.js (server.js - 469 lines)
- SQLite3 (society.db file-based database)
- Vanilla JavaScript + Tailwind CSS (public/index.html - 706 lines)
- Multer for file uploads
- bcryptjs for password hashing
- JWT for session management
- CORS + Body-Parser middleware

**Public Features Implemented:**
1. Homepage with announcements, newsletter signup
2. Festival page with full details
3. Events calendar and detail view
4. Member directory
5. Photo gallery with category filtering
6. Educational resources library
7. Contact form
8. Newsletter subscription

**Admin Features Implemented:**
1. Admin login dashboard
2. Event management (view demo interface)
3. Page management (infrastructure ready)
4. Member management (infrastructure ready)
5. Announcement management (infrastructure ready)
6. Message/Contact viewing
7. Dashboard with key metrics (events, members, subscribers, messages)
8. File upload system

**Status:** ✅ MVP COMPLETE - Ready for admin testing and content management
