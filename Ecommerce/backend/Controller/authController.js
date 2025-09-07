const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
require('dotenv').config();

const signup = (req, res) => {
  const { name, email, password } = req.body;
  
  // Check if user already exists
  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (results.length > 0) {
      return res.status(409).json({ error: 'User already exists with this email' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Create user
    db.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword],
      (err, results) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to create user' });
        }
        
        // Create a cart for the user
        db.query(
          'INSERT INTO carts (user_id) VALUES (?)',
          [results.insertId],
          (err) => {
            if (err) {
              console.error('Failed to create cart for user:', err);
            }
          }
        );
        
        // Generate JWT token
        const token = jwt.sign(
          { userId: results.insertId, email },
          process.env.JWT_SECRET || 'fallback_secret',
          { expiresIn: '24h' }
        );
        
        res.status(201).json({
          message: 'User created successfully',
          token,
          user: { id: results.insertId, name, email }
        });
      }
    );
  });
};

const login = (req, res) => {
  const { email, password } = req.body;
  
  // Check if user exists
  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = results[0];
    
    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '24h' }
    );
    
    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  });
};

module.exports = { signup, login };