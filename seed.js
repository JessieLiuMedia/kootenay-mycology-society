const bcrypt = require('bcryptjs');
const { db, initializeDatabase } = require('./db');

async function seedDatabase() {
  try {
    await initializeDatabase();
    console.log('Database schema initialized');

    // Seed admin user
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.run(
      `INSERT OR IGNORE INTO admin_users (email, password_hash, name, role) 
       VALUES (?, ?, ?, ?)`,
      ['admin@kootenay.ca', hashedPassword, 'Admin User', 'admin'],
      (err) => {
        if (err) console.error('Error seeding admin:', err);
        else console.log('Admin user seeded');
      }
    );

    // Seed pages
    const pages = [
      {
        title: 'About Us',
        slug: 'about',
        content: '<h2>About the Kootenay Mycological Society</h2><p>The Kootenay Mycological Society is dedicated to promoting the study and appreciation of fungi in the Kootenay region of British Columbia.</p>',
        meta_description: 'Learn about the Kootenay Mycological Society'
      },
      {
        title: 'Contact',
        slug: 'contact',
        content: '<h2>Get in Touch</h2><p>Have questions? We\'d love to hear from you. Use the contact form below or reach out directly.</p>',
        meta_description: 'Contact the Kootenay Mycological Society'
      },
      {
        title: 'Festival',
        slug: 'festival',
        content: '<h2>Summer Mushroom Festival</h2><p>Join us for our annual mushroom festival celebrating fungi, foraging, and community. Learn from experts, explore galleries, and connect with fellow enthusiasts.</p>',
        meta_description: 'Kootenay Summer Mushroom Festival'
      }
    ];

    pages.forEach(page => {
      db.run(
        `INSERT OR IGNORE INTO pages (title, slug, content, meta_description) 
         VALUES (?, ?, ?, ?)`,
        [page.title, page.slug, page.content, page.meta_description],
        (err) => {
          if (err) console.error('Error seeding page:', err);
          else console.log(`Page '${page.title}' seeded`);
        }
      );
    });

    // Seed events
    const events = [
      {
        title: 'Kootenay Summer Mushroom Festival',
        description: 'The highlight of our year! A full day celebration of mushrooms, fungi, and community. Features workshops, expert talks, photo gallery, vendor area, and more.',
        start_date: '2024-08-17',
        start_time: '09:00',
        end_date: '2024-08-17',
        end_time: '17:00',
        location: 'Lakeside Park',
        address: '650 Lakeside Drive',
        city: 'Nelson',
        province: 'BC',
        capacity: 200,
        registration_open: 1,
        registration_url: 'https://www.eventbrite.com',
        event_type: 'festival'
      },
      {
        title: 'Spring Foray - Morel Hunting',
        description: 'Join us for an early spring mushroom foray focused on finding morels in the Nelson area. Beginner-friendly!',
        start_date: '2024-05-12',
        start_time: '08:00',
        end_date: '2024-05-12',
        end_time: '12:00',
        location: 'Cottonwood Forest',
        address: 'Highway 3A, near Nelson',
        city: 'Nelson',
        province: 'BC',
        capacity: 30,
        registration_open: 1,
        event_type: 'foray'
      },
      {
        title: 'Mushroom Identification Workshop',
        description: 'Learn to identify common edible and toxic mushrooms of the Kootenay region. Includes hands-on practice with specimens.',
        start_date: '2024-06-15',
        start_time: '14:00',
        end_date: '2024-06-15',
        end_time: '16:30',
        location: 'Castlegar Community Center',
        address: '1101 - 7th Avenue',
        city: 'Castlegar',
        province: 'BC',
        capacity: 50,
        registration_open: 1,
        registration_url: 'https://www.eventbrite.com',
        event_type: 'workshop'
      }
    ];

    events.forEach(event => {
      db.run(
        `INSERT OR IGNORE INTO events 
         (title, description, start_date, start_time, end_date, end_time, location, address, city, province, capacity, registration_open, registration_url, event_type) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          event.title, event.description, event.start_date, event.start_time, event.end_date, event.end_time,
          event.location, event.address, event.city, event.province, event.capacity, event.registration_open,
          event.registration_url, event.event_type
        ],
        (err) => {
          if (err) console.error('Error seeding event:', err);
          else console.log(`Event '${event.title}' seeded`);
        }
      );
    });

    // Seed members
    const members = [
      {
        name: 'Dr. Sarah Thompson',
        email: 'sarah@kootenay.ca',
        phone: '250-555-0101',
        role: 'director',
        bio: 'Mycologist with 15 years of research experience. Director of the Kootenay Mycological Society.',
        display_public: 1,
        joined_date: '2010-01-15'
      },
      {
        name: 'John Martinez',
        email: 'john@kootenay.ca',
        phone: '250-555-0102',
        role: 'treasurer',
        bio: 'Passionate forager and fungi enthusiast. Manages society finances and events.',
        display_public: 1,
        joined_date: '2015-03-20'
      },
      {
        name: 'Emma Lee',
        email: 'emma@kootenay.ca',
        phone: '250-555-0103',
        role: 'volunteer',
        bio: 'Wildlife photographer capturing beautiful fungal specimens and forest ecosystems.',
        display_public: 1,
        joined_date: '2022-06-10'
      },
      {
        name: 'Michael Patterson',
        email: 'michael@kootenay.ca',
        role: 'member',
        bio: 'Mushroom cultivation expert. Runs educational workshops on indoor cultivation techniques.',
        display_public: 1,
        joined_date: '2023-01-05'
      }
    ];

    members.forEach(member => {
      db.run(
        `INSERT OR IGNORE INTO members (name, email, phone, role, bio, display_public, joined_date) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [member.name, member.email, member.phone, member.role, member.bio, member.display_public, member.joined_date],
        (err) => {
          if (err) console.error('Error seeding member:', err);
          else console.log(`Member '${member.name}' seeded`);
        }
      );
    });

    // Seed announcements
    const announcements = [
      {
        title: '🎉 Festival Registration Open!',
        content: 'Festival registration is now open. Secure your spot for the Kootenay Summer Mushroom Festival on August 17th!',
        icon: '🎉',
        importance: 'important',
        display_order: 1
      },
      {
        title: '📅 Spring Foray Scheduled',
        content: 'Our spring morel hunting foray is coming up on May 12th. All skill levels welcome!',
        icon: '📅',
        importance: 'normal',
        display_order: 2
      }
    ];

    announcements.forEach(ann => {
      db.run(
        `INSERT OR IGNORE INTO announcements (title, content, icon, importance, display_order) 
         VALUES (?, ?, ?, ?, ?)`,
        [ann.title, ann.content, ann.icon, ann.importance, ann.display_order],
        (err) => {
          if (err) console.error('Error seeding announcement:', err);
          else console.log(`Announcement '${ann.title}' seeded`);
        }
      );
    });

    // Seed resources
    const resources = [
      {
        title: 'Mushroom Identification Guide',
        description: 'Comprehensive guide to identifying edible and toxic mushrooms of the Pacific Northwest.',
        url: 'https://example.com/identification-guide',
        resource_type: 'guide',
        category: 'identification'
      },
      {
        title: 'Home Cultivation Basics',
        description: 'Learn how to grow oyster mushrooms and other species at home using simple techniques.',
        url: 'https://example.com/cultivation',
        resource_type: 'guide',
        category: 'cultivation'
      },
      {
        title: 'Ethical Foraging Practices',
        description: 'Guidelines for sustainable and responsible mushroom foraging in wild areas.',
        url: 'https://example.com/foraging',
        resource_type: 'document',
        category: 'foraging'
      }
    ];

    resources.forEach(resource => {
      db.run(
        `INSERT OR IGNORE INTO resources (title, description, url, resource_type, category) 
         VALUES (?, ?, ?, ?, ?)`,
        [resource.title, resource.description, resource.url, resource.resource_type, resource.category],
        (err) => {
          if (err) console.error('Error seeding resource:', err);
          else console.log(`Resource '${resource.title}' seeded`);
        }
      );
    });

    setTimeout(() => {
      console.log('\n✅ Database seeding complete!');
      console.log('Admin credentials: admin@kootenay.ca / admin123');
      process.exit(0);
    }, 1000);

  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
