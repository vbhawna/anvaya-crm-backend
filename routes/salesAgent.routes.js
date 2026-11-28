const express = require('express');
const salesAgentRoutes = express.Router();

const {
  createSalesAgent,
  getAllSalesAgents,
} = require('../controllers/salesAgent.controller');

salesAgentRoutes.post('/', createSalesAgent);
salesAgentRoutes.get('/', getAllSalesAgents);

module.exports = salesAgentRoutes;
