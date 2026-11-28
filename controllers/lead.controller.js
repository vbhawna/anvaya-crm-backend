const mongoose = require('mongoose');
const Lead = require('../models/lead.model');
const SalesAgent = require('../models/salesAgent.model');
const Tag = require('../models/tag.model');

// @desc    Create a new lead
// @route   POST /leads

const createLead = async (req, res) => {
  try {
    const { salesAgent, tags = [], ...leadInfo } = req.body;

    // Validate sales agent ID
    if (!salesAgent || !mongoose.isValidObjectId(salesAgent)) {
      return res.status(400).json({
        success: false,
        message: 'A valid sales agent ID is required',
      });
    }

    // Check whether sales agent exists
    const agentExists = await SalesAgent.findById(salesAgent);

    if (!agentExists) {
      return res.status(404).json({
        success: false,
        message: 'Sales agent not found',
      });
    }

    // Validate tags
    if (!Array.isArray(tags)) {
      return res.status(400).json({
        success: false,
        message: 'Tags must be an array',
      });
    }

    if (tags.some(tag => !mongoose.isValidObjectId(tag))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid tag ID provided',
      });
    }

    const uniqueTags = [...new Set(tags.map(String))];

    if (uniqueTags.length > 0) {
      const existingTags = await Tag.countDocuments({
        _id: { $in: uniqueTags },
      });

      if (existingTags !== uniqueTags.length) {
        return res.status(404).json({
          success: false,
          message: 'One or more tags do not exist',
        });
      }
    }

    // Create and save lead
    const lead = await Lead.create({
      ...leadInfo,
      salesAgent,
      tags: uniqueTags,
    });

    return res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: lead,
    });

  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Create Lead Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

module.exports = { createLead };
