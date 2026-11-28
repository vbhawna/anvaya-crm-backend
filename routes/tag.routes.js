const express = require('express');
const tagRouter = express.Router();

const {
  createTag,
  getAllTags,
} = require('../controllers/tag.controller');

tagRouter.post('/', createTag);
tagRouter.get('/', getAllTags);

module.exports = tagRouter;
