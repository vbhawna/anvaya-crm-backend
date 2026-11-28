const Tag = require('../models/tag.model');

// Create Tag
const createTag = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Tag name is required',
      });
    }

    const tag = await Tag.create({
      name: name.trim().toLowerCase(),
    });

    return res.status(201).json({
      success: true,
      message: 'Tag created successfully',
      data: tag,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Tag already exists',
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Create Tag Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// Get All Tags
const getAllTags = async (req, res) => {
  try {
    const tags = await Tag.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tags.length,
      data: tags,
    });

  } catch (error) {
    console.error('Get Tags Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

module.exports = {
  createTag,
  getAllTags,
};
