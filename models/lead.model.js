const mongoose = require('mongoose');

// Lead Schema
const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Lead name is required'],
  },
  source: {
    type: String,
    required: [true, 'Lead source is required'],
    enum: ['Website', 'Referral', 'Cold Call', 'Advertisement', 'Email', 'Other'],  // Predefined lead sources
  },
  salesAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SalesAgent',  // Reference to SalesAgent model
    required: [true, 'Sales Agent is required'],
  },
  status: {
    type: String,
    required: true,
    enum: ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Converted', 'Lost'],  // Predefined lead statuses
    default: 'New',
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
  },
  notes: {
    type: String,
  },
  tags: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tag',
  }],
  timeToClose: {
    type: Number,
    required: [true, 'Time to Close is required'],
    min: [1, 'Time to Close must be a positive number'],  // Positive integer validation
    validate: {
      validator: Number.isInteger,
      message: 'Time to Close must be a whole number',
    },
  },
  priority: {
    type: String,
    required: true,
    enum: ['High', 'Medium', 'Low'],  // Predefined priority levels
    default: 'Medium',
  },
  closedAt: {
    type: Date,  // Date when the lead becomes Converted or Lost
  },
}, 
{
    timestamps: true,  // Automatically adds createdAt and updatedAt fields
}
);

module.exports = mongoose.model('Lead', leadSchema);
