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


// @desc    Get all leads with filters, search, sorting and pagination
// @route   GET /leads

const getAllLeads = async (req, res) => {
  try {
    const {
      status,
      salesAgent,
      priority,
      source,
      search,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    // Build filter dynamically
    const filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (source) filter.source = source;

    if (salesAgent) {
      if (!mongoose.isValidObjectId(salesAgent)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid sales agent ID',
        });
      }

      filter.salesAgent = salesAgent;
    }

    // Search by lead name, company name or email
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { companyName: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    // Validate pagination values
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (currentPage - 1) * pageSize;

    // Only allow sorting by approved fields
    const allowedSortFields = [
      'createdAt',
      'updatedAt',
      'name',
      'priority',
      'timeToClose',
    ];

    const sortField = allowedSortFields.includes(sortBy)
      ? sortBy
      : 'createdAt';

    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const [leads, totalLeads] = await Promise.all([
      Lead.find(filter)
        .populate('salesAgent', 'name email')
        .populate('tags', 'name')
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(pageSize),

      Lead.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: leads.length,
      total: totalLeads,
      currentPage,
      totalPages: Math.ceil(totalLeads / pageSize),
      data: leads,
    });

  } catch (error) {
    console.error('Get All Leads Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};


// @desc    Get a single lead by ID
// @route   GET /leads/:id

const getLeadById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lead ID',
      });
    }

    const lead = await Lead.findById(id)
      .populate('salesAgent', 'name email')
      .populate('tags', 'name');

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: lead,
    });

  } catch (error) {
    console.error('Get Lead Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};


// @desc    Update a lead
// @route   PUT /leads/:id

const updateLead = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lead ID',
      });
    }

    const lead = await Lead.findById(id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found',
      });
    }

    const {
      name,
      companyName,
      email,
      phone,
      notes,
      source,
      salesAgent,
      status,
      priority,
      timeToClose,
      tags,
    } = req.body;

    // Validate sales agent only when supplied
    if (salesAgent !== undefined) {
      if (!mongoose.isValidObjectId(salesAgent)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid sales agent ID',
        });
      }

      const agentExists = await SalesAgent.findById(salesAgent);

      if (!agentExists) {
        return res.status(404).json({
          success: false,
          message: 'Sales agent not found',
        });
      }

      lead.salesAgent = salesAgent;
    }

    // Validate tags only when supplied
    if (tags !== undefined) {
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

      const existingTags = await Tag.countDocuments({
        _id: { $in: uniqueTags },
      });

      if (existingTags !== uniqueTags.length) {
        return res.status(404).json({
          success: false,
          message: 'One or more tags do not exist',
        });
      }

      lead.tags = uniqueTags;
    }

    // Update only fields explicitly allowed
    const updates = {
      name,
      companyName,
      email,
      phone,
      notes,
      source,
      status,
      priority,
      timeToClose,
    };

    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        lead[key] = value;
      }
    });

    // Manage closedAt based on the new status
    if (status !== undefined) {
      if (['Converted', 'Lost'].includes(status)) {
        if (!['Converted', 'Lost'].includes(lead.status) || !lead.closedAt) {
          lead.closedAt = new Date();
        }
      } else {
        lead.closedAt = undefined;
      }
    }

    await lead.save();

    const updatedLead = await Lead.findById(id)
      .populate('salesAgent', 'name email')
      .populate('tags', 'name');

    return res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: updatedLead,
    });

  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Update Lead Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};


// @desc    Delete a lead
// @route   DELETE /leads/:id

const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lead ID',
      });
    }

    const lead = await Lead.findByIdAndDelete(id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Lead deleted successfully',
    });

  } catch (error) {
    console.error('Delete Lead Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

module.exports = {
  createLead,
  getAllLeads,
  getLeadById,
  updateLead,
  deleteLead,
};
