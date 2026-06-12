const db = require('./db');
const bcrypt = require('bcryptjs');

console.log('Initializing database...');

db.serialize(() => {
  // Create users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`, (err) => { if (err) console.error('users table:', err.message); else console.log('users table ready'); });

  // Create vehicles table
  db.run(`CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_name TEXT NOT NULL,
    vehicle_type TEXT NOT NULL,
    brand TEXT,
    model TEXT,
    price_per_day REAL NOT NULL,
    fuel_type TEXT,
    seating_capacity INTEGER,
    vehicle_number TEXT UNIQUE,
    image_url TEXT,
    availability_status TEXT DEFAULT 'available',
    description TEXT
  )`, (err) => { if (err) console.error('vehicles table:', err.message); else console.log('vehicles table ready'); });

  // Create bookings table
  db.run(`CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    vehicle_id INTEGER NOT NULL,
    pickup_date TEXT NOT NULL,
    return_date TEXT NOT NULL,
    pickup_location TEXT NOT NULL,
    total_amount REAL NOT NULL,
    booking_status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(vehicle_id) REFERENCES vehicles(id)
  )`, (err) => { if (err) console.error('bookings table:', err.message); else console.log('bookings table ready'); });

  // Create feedback table
  db.run(`CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    vehicle_id INTEGER NOT NULL,
    booking_id INTEGER,
    rating INTEGER NOT NULL,
    comments TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(vehicle_id) REFERENCES vehicles(id)
  )`, (err) => { if (err) console.error('feedback table:', err.message); else console.log('feedback table ready'); });

  // Seed admin user
  const adminPassword = bcrypt.hashSync('admin123', 10);
  db.run(`INSERT OR IGNORE INTO users (full_name, email, phone, password, role)
    VALUES (?, ?, ?, ?, ?)`,
    ['Administrator', 'admin@vehiclehub.com', '9876543210', adminPassword, 'admin'],
    (err) => { if (err) console.error('Admin seed:', err.message); else console.log('Admin user seeded'); }
  );

  // Seed demo user
  const userPassword = bcrypt.hashSync('user123', 10);
  db.run(`INSERT OR IGNORE INTO users (full_name, email, phone, password, role)
    VALUES (?, ?, ?, ?, ?)`,
    ['Arjun Kumar', 'arjun@example.com', '9123456780', userPassword, 'user'],
    (err) => { if (err) console.error('Demo user seed:', err.message); else console.log('Demo user seeded'); }
  );

  // Seed vehicles
  const vehicles = [
    ['Swift Dzire', 'Sedan', 'Maruti Suzuki', 'Dzire 2023', 1800, 'Petrol', 5, 'TN01AB1234', 'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=600', 'available', 'Comfortable sedan perfect for city travel and long trips. Fuel-efficient with modern features.'],
    ['Fortuner', 'SUV', 'Toyota', 'Fortuner 2023', 4500, 'Diesel', 7, 'TN02CD5678', 'https://images.unsplash.com/photo-1551830820-330a71b99659?w=600', 'available', 'Powerful SUV with excellent off-road capability. Ideal for group travel and mountain trips.'],
    ['Royal Enfield Classic 350', 'Bike', 'Royal Enfield', 'Classic 350', 800, 'Petrol', 2, 'TN03EF9012', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', 'available', 'Iconic motorcycle for adventure seekers. Perfect for solo trips and scenic rides.'],
    ['Innova Crysta', 'Van', 'Toyota', 'Innova 2022', 3200, 'Diesel', 8, 'TN04GH3456', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600', 'available', 'Spacious MPV ideal for family outings and group travel with maximum comfort.'],
    ['Activa 6G', 'Scooter', 'Honda', 'Activa 6G', 400, 'Petrol', 2, 'TN05IJ7890', 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=600', 'available', 'Easy-to-ride scooter for city commuting. Best for short distances and quick errands.'],
    ['BMW 3 Series', 'Luxury', 'BMW', '3 Series 2023', 8000, 'Petrol', 5, 'TN06KL1234', 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600', 'available', 'Premium luxury sedan offering unmatched driving experience and sophisticated interiors.'],
    ['Tata Nexon EV', 'SUV', 'Tata Motors', 'Nexon EV Max', 2800, 'Electric', 5, 'TN07MN5678', 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=600', 'available', 'Eco-friendly electric SUV with impressive range. Zero emissions, modern tech features.'],
    ['Tempo Traveller', 'Van', 'Force Motors', 'Traveller 12+1', 5500, 'Diesel', 13, 'TN08OP9012', 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600', 'available', 'Large passenger van ideal for pilgrimages, corporate outings, and large group travel.'],
    ['Honda City', 'Sedan', 'Honda', 'City 5th Gen', 2200, 'Petrol', 5, 'TN09QR3456', 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=600', 'available', 'Stylish and refined sedan with premium cabin feel and excellent fuel efficiency.'],
    ['KTM Duke 390', 'Bike', 'KTM', 'Duke 390 2023', 1200, 'Petrol', 2, 'TN10ST7890', 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=600', 'available', 'High-performance sports bike for thrill-seekers. Aggressive styling with sharp handling.']
  ];

  vehicles.forEach(v => {
    db.run(`INSERT OR IGNORE INTO vehicles
      (vehicle_name, vehicle_type, brand, model, price_per_day, fuel_type, seating_capacity, vehicle_number, image_url, availability_status, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, v,
      (err) => { if (err) console.error('Vehicle seed error:', err.message); }
    );
  });

  console.log('Vehicle seed data inserted');
  console.log('\n=== Database Initialization Complete ===');
  console.log('Admin Login: admin@vehiclehub.com / admin123');
  console.log('Demo User:  arjun@example.com / user123');
  console.log('=========================================\n');
});

setTimeout(() => { db.close(); }, 2000);
