
import FoodItem from '../models/FoodItem.js';

const populate = [
  { path: 'category', select: 'name' },
  { path: 'unit', select: 'name' }
];

// GET /api/food-items
// Retrieve only the authenticated user's food items
export const getAll = async (req, res) => {
  try {
    const items = await FoodItem.find({
      userId: req.user._id
    }).populate(populate);

    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/food-items/:id
// Retrieve one food item belonging to the authenticated user
export const getById = async (req, res) => {
  try {
    const item = await FoodItem.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate(populate);

    if (!item) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/food-items
// Automatically associate the food item with the authenticated user
export const create = async (req, res) => {
  try {
    const item = await FoodItem.create({
      ...req.body,
      userId: req.user._id
    });

    res.status(201).json(await item.populate(populate));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/food-items/:id
// Update only the authenticated user's food item
export const update = async (req, res) => {
  try {
    const { userId, ...updates } = req.body;

    const item = await FoodItem.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    ).populate(populate);

    if (!item) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/food-items/:id
// Delete only the authenticated user's food item
export const remove = async (req, res) => {
  try {
    const item = await FoodItem.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!item) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    res.json({ message: 'Food item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/food-items
// Delete only the authenticated user's food items
export const removeAll = async (req, res) => {
  try {
    const result = await FoodItem.deleteMany({
      userId: req.user._id
    });

    res.json({
      message: 'Your food items deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
