const express = require('express');
const router = express.Router();
const ArticleController = require('../controllers/ArticleController');
const ArticleService = require('../services/ArticleService');
const authMiddleware = require('../middlewares/authMiddleware');

// Instanciation du contrôleur avec ses dépendances
const articleService = new ArticleService();
const articleController = new ArticleController(articleService);

// Routes pour les articles (toutes protégées par authentification)
router.get('/', authMiddleware, (req, res) => articleController.getAll(req, res));
router.get('/:id', authMiddleware, (req, res) => articleController.getById(req, res));
router.post('/', authMiddleware, (req, res) => articleController.create(req, res));
router.put('/:id', authMiddleware, (req, res) => articleController.update(req, res));
router.delete('/:id', authMiddleware, (req, res) => articleController.delete(req, res));

module.exports = router;