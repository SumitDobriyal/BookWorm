const express = require('express');
const bookController = require('../controllers/book.controller');
const { authenticateToken, optionalAuthenticate, requireRole, requireApprovedAuthorOrSuperAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', optionalAuthenticate, (req, res, next) => bookController.getAll(req, res, next));
router.get('/:id', optionalAuthenticate, (req, res, next) => bookController.getById(req, res, next));
router.post('/', authenticateToken, requireApprovedAuthorOrSuperAdmin, (req, res, next) => bookController.create(req, res, next));
router.put('/:id', authenticateToken, requireApprovedAuthorOrSuperAdmin, (req, res, next) => bookController.update(req, res, next));
router.delete('/:id', authenticateToken, requireApprovedAuthorOrSuperAdmin, (req, res, next) => bookController.delete(req, res, next));
router.post('/:id/rate', authenticateToken, requireRole('customer'), (req, res, next) => bookController.rate(req, res, next));

module.exports = router;
