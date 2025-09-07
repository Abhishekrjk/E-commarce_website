const express = require('express');
const {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getCategories
} = require('../controllers/itemController');
const { authenticateToken } = require('../middleware/auth');
const { validateItem } = require('../middleware/validation');

const router = express.Router();

router.get('/', getAllItems);
router.get('/categories', getCategories);
router.get('/:id', getItemById);
router.post('/', authenticateToken, validateItem, createItem);
router.put('/:id', authenticateToken, validateItem, updateItem);
router.delete('/:id', authenticateToken, deleteItem);

module.exports = router;