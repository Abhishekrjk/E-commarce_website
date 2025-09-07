const db = require('../config/database');

const getCart = (req, res) => {
  const userId = req.user.userId;
  
  // Get user's cart with items
  const query = `
    SELECT 
      ci.id as cart_item_id,
      i.id as item_id,
      i.name,
      i.description,
      i.price,
      i.image_url,
      ci.quantity,
      (i.price * ci.quantity) as total_price
    FROM carts c
    JOIN cart_items ci ON c.id = ci.cart_id
    JOIN items i ON ci.item_id = i.id
    WHERE c.user_id = ?
  `;
  
  db.query(query, [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch cart' });
    }
    
    // Calculate total
    const total = results.reduce((sum, item) => sum + parseFloat(item.total_price), 0);
    
    res.json({
      items: results,
      total: total.toFixed(2)
    });
  });
};

const addToCart = (req, res) => {
  const userId = req.user.userId;
  const { itemId, quantity = 1 } = req.body;
  
  // First get the user's cart
  db.query('SELECT id FROM carts WHERE user_id = ?', [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    const cartId = results[0].id;
    
    // Check if item already exists in cart
    db.query(
      'SELECT * FROM cart_items WHERE cart_id = ? AND item_id = ?',
      [cartId, itemId],
      (err, results) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        
        if (results.length > 0) {
          // Update quantity if item already in cart
          const newQuantity = results[0].quantity + quantity;
          db.query(
            'UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND item_id = ?',
            [newQuantity, cartId, itemId],
            (err) => {
              if (err) {
                return res.status(500).json({ error: 'Failed to update cart' });
              }
              res.json({ message: 'Item quantity updated in cart' });
            }
          );
        } else {
          // Add new item to cart
          db.query(
            'INSERT INTO cart_items (cart_id, item_id, quantity) VALUES (?, ?, ?)',
            [cartId, itemId, quantity],
            (err) => {
              if (err) {
                return res.status(500).json({ error: 'Failed to add item to cart' });
              }
              res.status(201).json({ message: 'Item added to cart' });
            }
          );
        }
      }
    );
  });
};

const updateCartItem = (req, res) => {
  const userId = req.user.userId;
  const { itemId } = req.params;
  const { quantity } = req.body;
  
  if (quantity < 1) {
    return removeFromCart(req, res);
  }
  
  // Get user's cart
  db.query('SELECT id FROM carts WHERE user_id = ?', [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    const cartId = results[0].id;
    
    // Update item quantity
    db.query(
      'UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND item_id = ?',
      [quantity, cartId, itemId],
      (err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to update cart item' });
        }
        res.json({ message: 'Cart item updated' });
      }
    );
  });
};

const removeFromCart = (req, res) => {
  const userId = req.user.userId;
  const { itemId } = req.params;
  
  // Get user's cart
  db.query('SELECT id FROM carts WHERE user_id = ?', [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    const cartId = results[0].id;
    
    // Remove item from cart
    db.query(
      'DELETE FROM cart_items WHERE cart_id = ? AND item_id = ?',
      [cartId, itemId],
      (err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to remove item from cart' });
        }
        res.json({ message: 'Item removed from cart' });
      }
    );
  });
};

const clearCart = (req, res) => {
  const userId = req.user.userId;
  
  // Get user's cart
  db.query('SELECT id FROM carts WHERE user_id = ?', [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    const cartId = results[0].id;
    
    // Clear all items from cart
    db.query(
      'DELETE FROM cart_items WHERE cart_id = ?',
      [cartId],
      (err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to clear cart' });
        }
        res.json({ message: 'Cart cleared' });
      }
    );
  });
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
};