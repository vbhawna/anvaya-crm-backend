const express = require('express');
const leadRouter = express.Router();

const {
  createLead,
  getAllLeads,
  getLeadById,
  updateLead,
  deleteLead,
} = require('../controllers/lead.controller');

// POST /leads
leadRouter.post('/', createLead);

// GET /leads
leadRouter.get('/', getAllLeads);

// GET /leads/:id
leadRouter.get('/:id', getLeadById);

// PUT /leads/:id
leadRouter.put('/:id', updateLead);

// DELETE /leads/:id
leadRouter.delete('/:id', deleteLead);

module.exports = leadRouter;