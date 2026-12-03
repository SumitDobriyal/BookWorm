const express = require('express');
const categoryController = require('../controllers/category.controller');
const { optionalAuthenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', optionalAuthenticate, (req, res, next) => categoryController.getAll(req, res, next));

module.exports = router;
