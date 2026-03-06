import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, 'solvehub.db'));

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT,
    googleId TEXT UNIQUE,
    points INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    role TEXT DEFAULT 'user', -- 'user', 'expert', 'admin'
    avatar TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS experts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER UNIQUE NOT NULL,
    bio TEXT,
    categories TEXT, -- JSON array
    hourlyRate REAL,
    rating REAL DEFAULT 0,
    reviewsCount INTEGER DEFAULT 0,
    status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    authorId INTEGER NOT NULL,
    category TEXT NOT NULL,
    tags TEXT, -- JSON array
    upvotes INTEGER DEFAULT 0,
    downvotes INTEGER DEFAULT 0,
    bestAnswerId INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (authorId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    questionId INTEGER NOT NULL,
    authorId INTEGER NOT NULL,
    content TEXT NOT NULL,
    upvotes INTEGER DEFAULT 0,
    downvotes INTEGER DEFAULT 0,
    isAI BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (questionId) REFERENCES questions(id),
    FOREIGN KEY (authorId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    targetType TEXT NOT NULL, -- 'question', 'answer'
    targetId INTEGER NOT NULL,
    authorId INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (authorId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    name TEXT NOT NULL,
    icon TEXT,
    awarded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    message TEXT NOT NULL,
    type TEXT, -- 'answer', 'expert', 'points', 'system'
    isRead BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    userId INTEGER NOT NULL,
    questionId INTEGER NOT NULL,
    PRIMARY KEY (userId, questionId),
    FOREIGN KEY (userId) REFERENCES users(id),
    FOREIGN KEY (questionId) REFERENCES questions(id)
  );

  CREATE TABLE IF NOT EXISTS expert_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expertId INTEGER NOT NULL,
    userId INTEGER NOT NULL,
    scheduledAt DATETIME NOT NULL,
    duration INTEGER, -- in minutes
    status TEXT DEFAULT 'scheduled', -- 'scheduled', 'completed', 'cancelled'
    price REAL,
    paymentStatus TEXT DEFAULT 'pending',
    FOREIGN KEY (expertId) REFERENCES experts(id),
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  -- Insert AI System User if not exists
  INSERT OR IGNORE INTO users (id, name, email, role, avatar) 
  VALUES (0, 'SolveHub AI', 'ai@solvehub.com', 'admin', 'https://api.dicebear.com/7.x/bottts/svg?seed=SolveHubAI');
`);

export default db;
