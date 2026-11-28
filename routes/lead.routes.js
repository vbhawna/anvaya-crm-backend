const express = require('express');
const leadRouter = express.Router();

const { createLead } = require('../controllers/lead.controller');

// POST /leads
leadRouter.post('/', createLead);

module.exports = leadRouter;