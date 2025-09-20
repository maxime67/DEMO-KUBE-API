const BaseRepository = require("../orm/baseRepository");

class UserRepository extends BaseRepository {
    constructor(database) {
        super('users', database);
    }

    async findByUsername(username) {
        const query = 'SELECT * FROM users WHERE username = $1';
        const result = await this.db.query(query, [username]);
        return result.rows[0] || null;
    }

    async findByEmail(email) {
        const query = 'SELECT * FROM users WHERE email = $1';
        const result = await this.db.query(query, [email]);
        return result.rows[0] || null;
    }

    async findByUsernameOrEmail(usernameOrEmail) {
        const query = 'SELECT * FROM users WHERE username = $1 OR email = $1';
        const result = await this.db.query(query, [usernameOrEmail]);
        return result.rows[0] || null;
    }
}

module.exports = UserRepository;
