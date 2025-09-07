const db = require('../config/database');

const getAllItems = (req, res) => {
  const { category, minPrice, maxPrice, sort } = req.query;
  let query = 'SELECT * FROM items WHERE 1=1';
  const params = [];
  
  // Apply filters
  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }
  
  if (minPrice) {
    query += ' AND price >= ?';
    params.push(parseFloat(minPrice));
  }
  
  if (maxPrice) {
    query += ' AND price <= ?';
    params.push(parseFloat(maxPrice));
  }
  
  // Apply sorting
  if (sort === 'price_asc') {
    query += ' ORDER BY price ASC';
  } else if (sort === 'price_desc') {
    query += ' ORDER BY price DESC';
  } else {
    query += ' ORDER BY created_at DESC';
  }
  
  db.query(query, params, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch items' });
    }
    res.json(results);
  });
};

const getItemById = (req, res) => {
  const { id } = req.params;
  
  db.query('SELECT * FROM items WHERE id = ?', [id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    res.json(results[0]);
  });
};

const createItem = (req, res) => {
  const { name, description, price, category, image_url, stock } = req.body;
  
  db.query(
    'INSERT INTO items (name, description, price, category, image_url, stock) VALUES (?, ?, ?, ?, ?, ?)',
    [name, description, price, category, image_url, stock],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to create item' });
      }
      
      res.status(201).json({
        message: 'Item created successfully',
        itemId: results.insertId
      });
    }
  );
};

const updateItem = (req, res) => {
  const { id } = req.params;
  const { name, description, price, category, image_url, stock } = req.body;
  
  db.query(
    'UPDATE items SET name = ?, description = ?, price = ?, category = ?, image_url = ?, stock = ? WHERE id = ?',
    [name, description, price, category, image_url, stock, id],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to update item' });
      }
      
      res.json({ message: 'Item updated successfully' });
    }
  );
};

const deleteItem = (req, res) => {
  const { id } = req.params;
  
  db.query('DELETE FROM items WHERE id = ?', [id], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete item' });
    }
    
    res.json({ message: 'Item deleted successfully' });
  });
};

const getCategories = (req, res) => {
  db.query('SELECT DISTINCT category FROM items ORDER BY category', (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch categories' });
    }
    
    const categories = results.map(row => row.category);
    res.json(categories);
  });
};

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getCategories
};