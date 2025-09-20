const JwtService = require('../services/JwtService');
const UserService = require('../services/UserService');
const { database } = require('../config/database');

const jwtService = new JwtService();
const userService = new UserService(database);

const authMiddleware = async (req, res, next) => {
    try {
        // Récupérer le token depuis l'en-tête Authorization
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                error: 'Token d\'authentification manquant'
            });
        }

        // Vérifier le format "Bearer <token>"
        const tokenParts = authHeader.split(' ');
        if (tokenParts.length !== 2 || tokenParts[0] !== 'Bearer') {
            return res.status(401).json({
                error: 'Format de token invalide'
            });
        }

        const token = tokenParts[1];

        // Vérifier et décoder le token
        const decoded = jwtService.verifyToken(token);

        // Récupérer l'utilisateur complet depuis la base
        const user = await userService.findById(decoded.id);
        if (!user) {
            return res.status(401).json({
                error: 'Utilisateur non trouvé'
            });
        }

        // Ajouter l'utilisateur à la requête
        req.user = user;
        next();

    } catch (error) {
        return res.status(401).json({
            error: 'Token invalide',
            details: error.message
        });
    }
};

module.exports = authMiddleware;