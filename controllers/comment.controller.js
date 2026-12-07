const mongoose = require('mongoose');
const Comment = require('../models/comment.model');
const Lead = require('../models/lead.model');
const SalesAgent = require('../models/salesAgent.model');

const createComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { salesAgentId, commentText } = req.body;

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

    if (!mongoose.isValidObjectId(salesAgentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid sales agent ID',
      });
    }

    const salesAgent = await SalesAgent.findById(salesAgentId);

    if (!salesAgent) {
      return res.status(404).json({
        success: false,
        message: 'Sales agent not found',
      });
    }

    if (typeof commentText !== 'string' || !commentText.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Comment text is required',
      });
    }

    const comment = await Comment.create({
      lead: id,
      author: salesAgentId,
      commentText: commentText.trim(),
    });

    await comment.populate([
      { path: 'author', select: 'name email' },
      { path: 'lead', select: 'name companyName' },
    ]);

    return res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      data: comment,
    });


  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Create Comment Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

const getCommentsByLeadId = async (req, res) => {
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

    const comments = await Comment.find({ lead: id })
      .populate('author', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: comments.length,
      message: 'Comments retrieved successfully',
      data: comments,
    });
  } catch (error) {
    console.error('Get Comments Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

module.exports = { createComment, getCommentsByLeadId };