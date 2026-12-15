

const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// Create database
const db = new sqlite3.Database(
    process.env.CAMPUS_DB || path.join(__dirname, "campus.db"),
    (err) => {
        if (err) {
            console.error("Database connection failed:", err.message);
        } else {
            console.log("Connected to Campus Lost and Found Database!");
        }
    }
);

db.serialize()
db.run('PRAGMA foreign_keys = ON')
db.run('PRAGMA busy_timeout = 5000')
// Create users table
db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Create items table
db.run(`
    CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        item_name TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        location TEXT NOT NULL,
        item_date TEXT NOT NULL,
        item_type TEXT NOT NULL CHECK(item_type IN ('lost', 'found')),
        status TEXT DEFAULT 'open',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
`);

// Preserve reports in older copies of Monica's database.
db.ready=new Promise((resolve,reject)=>{
 db.all('PRAGMA table_info(items)',(err,columns)=>{
  if(err)return reject(err)
  if(columns.some(c=>c.name==='resolved_at'))return resolve()
  db.run('ALTER TABLE items ADD COLUMN resolved_at TEXT',err=>err?reject(err):resolve())
 })
})
module.exports = db;
