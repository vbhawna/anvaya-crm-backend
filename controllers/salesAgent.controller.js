const SalesAgent = require('../models/salesAgent.model');

// Create Sales Agent
const createSalesAgent = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required',
      });
    }

    const agent = await SalesAgent.create({
      name,
      email,
    });

    return res.status(201).json({
      success: true,
      message: 'Sales agent created successfully',
      data: agent,
    });

  } catch (error) {
        // Invalid email format
        if (
            error.name === 'ValidationError' &&
            error.errors.email?.kind === 'regexp'
        ) {
            return res.status(400).json({
            error: "Invalid input: 'email' must be a valid email address.",
            });
        }

        // Duplicate email
        if (error.code === 11000) {
            return res.status(409).json({
            success: false,
            message: 'Email already exists',
            field: Object.keys(error.keyValue)[0],
            });
        }

        // Other Mongoose validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({
            success: false,
            message: error.message,
            });
        }

        console.error('Create Sales Agent Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error',
        });
    }
};

// Get All Sales Agents
const getAllSalesAgents = async (req, res) => {
  try {
    const agents = await SalesAgent.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: agents.length,
      data: agents,
    });

  } catch (error) {
    console.error('Get Sales Agents Error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

module.exports = {
  createSalesAgent,
  getAllSalesAgents,
};
