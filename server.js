// Minimal Express backend for Poppy Seed (users: sqlite3, passwords hashed with bcrypt)
const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const session = require('express-session');
const fs = require('fs');

const app = express();
const DB_FILE = path.join(__dirname, 'data', 'users.db');
const PORT = process.env.PORT || 3000;

// ensure data folder
if(!fs.existsSync(path.join(__dirname,'data'))){
    fs.mkdirSync(path.join(__dirname,'data'));
}

// init sqlite
const db = new sqlite3.Database(DB_FILE);
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    email TEXT UNIQUE,
    password TEXT
  )`);
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({ secret: 'poppy_secret_key_2025', resave: false, saveUninitialized: false }));
// Serve static frontend from /public
app.use('/', express.static(path.join(__dirname, 'public')));

// API: register
app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body;
  if(!username || !email || !password) return res.json({ ok:false, error:'Faltan campos' });
  // check existing
  db.get('SELECT id FROM users WHERE username = ? OR email = ?', [username, email], (err, row) => {
    if(err) return res.json({ ok:false, error: 'DB error' });
    if(row) return res.json({ ok:false, error: 'Usuario o correo ya existe' });
    // hash
    bcrypt.hash(password, 10, (err, hash) => {
      if(err) return res.json({ ok:false, error:'Error en hash' });
      db.run('INSERT INTO users (username,email,password) VALUES (?,?,?)', [username, email, hash], function(err){
        if(err) return res.json({ ok:false, error:'Error al crear usuario' });
        // set session
        req.session.user = { id: this.lastID, username, email };
        return res.json({ ok:true, username });
      });
    });
  });
});

// API: login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if(!username || !password) return res.json({ ok:false, error:'Faltan campos' });
  db.get('SELECT id,username,email,password FROM users WHERE username = ? OR email = ?', [username, username], (err, row) => {
    if(err) return res.json({ ok:false, error:'DB error' });
    if(!row) return res.json({ ok:false, error:'Usuario no encontrado' });
    bcrypt.compare(password, row.password, (err, same) => {
      if(err) return res.json({ ok:false, error:'Error de comparación' });
      if(!same) return res.json({ ok:false, error:'Contraseña incorrecta' });
      req.session.user = { id: row.id, username: row.username, email: row.email };
      return res.json({ ok:true, username: row.username });
    });
  });
});

// API: current user
app.get('/api/user', (req, res) => {
  if(req.session && req.session.user) return res.json({ username: req.session.user.username, email: req.session.user.email });
  return res.json({});
});

// API: logout
app.post('/api/logout', (req, res) => {
  req.session.destroy(() => { res.json({ ok:true }); });
});

app.listen(PORT, () => console.log('Server running on port', PORT));
