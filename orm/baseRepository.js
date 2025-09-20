class BaseRepository {
    constructor(tableName, database) {
        this.tableName = tableName;
        this.db = database;
    }

    async findAll(orderBy = 'id', order = 'ASC') {
        const query = `SELECT * FROM ${this.tableName} ORDER BY ${orderBy} ${order}`;
        const result = await this.db.query(query);
        return result.rows;
    }

    async findById(id) {
        const query = `SELECT * FROM ${this.tableName} WHERE id = $1`;
        const result = await this.db.query(query, [id]);
        return result.rows[0] || null;
    }

    async create(data) {
        const keys = Object.keys(data);
        const values = Object.values(data);
        const placeholders = keys.map((_, index) => `$${index + 1}`).join(', ');

        const query = `
            INSERT INTO ${this.tableName} (${keys.join(', ')}) 
            VALUES (${placeholders}) 
            RETURNING *
        `;

        const result = await this.db.query(query, values);
        return result.rows[0];
    }

    async update(id, data) {
        const keys = Object.keys(data);
        const values = Object.values(data);
        const setClause = keys.map((key, index) => `${key} = $${index + 2}`).join(', ');

        const query = `
            UPDATE ${this.tableName} 
            SET ${setClause} 
            WHERE id = $1 
            RETURNING *
        `;

        const result = await this.db.query(query, [id, ...values]);
        return result.rows[0] || null;
    }

    async delete(id) {
        const query = `DELETE FROM ${this.tableName} WHERE id = $1 RETURNING *`;
        const result = await this.db.query(query, [id]);
        return result.rows[0] || null;
    }

    async count() {
        const query = `SELECT COUNT(*) as count FROM ${this.tableName}`;
        const result = await this.db.query(query);
        return parseInt(result.rows[0].count);
    }
}

module.exports = BaseRepository;