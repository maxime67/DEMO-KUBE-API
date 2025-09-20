const errorHandler = (err, req, res, next) => {
    console.error('Erreur:', err);

    // Erreur de validation JWT
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            error: 'Token invalide'
        });
    }

    // Erreur de token expiré
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            error: 'Token expiré'
        });
    }

    // Erreur de validation
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            error: 'Données invalides',
            details: err.message
        });
    }

    // Erreur générique
    res.status(500).json({
        error: 'Erreur interne du serveur'
    });
};