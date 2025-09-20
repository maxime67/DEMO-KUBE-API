const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const UserService = require('../services/UserService');
const JwtService = require('../services/JwtService');

// Instanciation du contrôleur avec ses dépendances
const userService = new UserService();
const jwtService = new JwtService();
const authController = new AuthController(userService, jwtService);

// Routes d'authentification (publiques)
router.post('/login', (req, res) => authController.login(req, res));
router.post('/register', (req, res) => authController.register(req, res));

module.exports = router;