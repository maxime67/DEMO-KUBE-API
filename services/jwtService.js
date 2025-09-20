const jwt = require('jsonwebtoken');

class JwtService {
    constructor() {
        this.secret = process.env.JWT_SECRET || 'votre-secret-super-securise';
        this.expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    }

    generateToken(user) {
        const payload = {
            id: user.id,
            username: user.username,
            email: user.email
        };

        return jwt.sign(payload, this.secret, { expiresIn: this.expiresIn });
    }

    verifyToken(token) {
        try {
            return jwt.verify(token, this.secret);
        } catch (error) {
            throw new Error('Token invalide');
        }
    }
}

module.exports = JwtService;
