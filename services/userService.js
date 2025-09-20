const bcrypt = require('bcrypt');
const { User } = require('../models/User');
const { baseRepository } = require('../orm/baseRepository')

const UserRepository = require('../repositories/UserRepository');

class UserService {
    constructor(database) {
        this.userRepository = new UserRepository(database);
    }

    async findByUsername(username) {
        const userData = await this.userRepository.findByUsername(username);
        return userData ? this.mapToUser(userData) : null;
    }

    async findById(id) {
        const userData = await this.userRepository.findById(id);
        return userData ? this.mapToUser(userData) : null;
    }

    async createUser(username, email, password) {
        // Vérifier si l'utilisateur existe déjà
        const existingUser = await this.userRepository.findByUsernameOrEmail(username);
        if (existingUser) {
            throw new Error('Utilisateur ou email déjà existant');
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);

        // Créer l'utilisateur
        const userData = await this.userRepository.create({
            username,
            email,
            password: hashedPassword
        });

        return this.mapToUser(userData);
    }

    async authenticate(username, password) {
        const userData = await this.userRepository.findByUsername(username);
        if (!userData) {
            return null;
        }

        const isPasswordValid = await bcrypt.compare(password, userData.password);
        if (!isPasswordValid) {
            return null;
        }

        return this.mapToUser(userData);
    }

    async updateUser(id, updateData) {
        // Si le mot de passe est fourni, le hasher
        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, 10);
        }

        const userData = await this.userRepository.update(id, updateData);
        if (!userData) {
            throw new Error('Utilisateur non trouvé');
        }

        return this.mapToUser(userData);
    }

    // Mapper les données de la base vers le modèle User
    mapToUser(userData) {
        return new User(
            userData.id,
            userData.username,
            userData.email,
            userData.password,
            userData.created_at
        );
    }
}

module.exports = UserService;
