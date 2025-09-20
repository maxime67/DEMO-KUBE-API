const BaseRepository = require('../orm/BaseRepository');


class ArticleRepository extends BaseRepository {
    constructor(database) {
        super('articles', database);
    }

    async findByAuthor(authorId, limit = null, offset = null) {
        let query = 'SELECT * FROM articles WHERE author_id = $1 ORDER BY created_at DESC';
        const params = [authorId];

        if (limit) {
            query += ` LIMIT $${params.length + 1}`;
            params.push(limit);
        }

        if (offset) {
            query += ` OFFSET $${params.length + 1}`;
            params.push(offset);
        }

        const result = await this.db.query(query, params);
        return result.rows;
    }

    async search(searchTerm, limit = 20, offset = 0) {
        const query = `
            SELECT * FROM articles 
            WHERE nom ILIKE $1 OR description ILIKE $1 
            ORDER BY created_at DESC 
            LIMIT $2 OFFSET $3
        `;
        const searchPattern = `%${searchTerm}%`;
        const result = await this.db.query(query, [searchPattern, limit, offset]);
        return result.rows;
    }

    async findPublishedArticles(limit = 20, offset = 0) {
        const query = `
            SELECT a.*, u.username as author_name 
            FROM articles a 
            JOIN users u ON a.author_id = u.id 
            WHERE a.date_publication <= CURRENT_TIMESTAMP 
            ORDER BY a.date_publication DESC 
            LIMIT $1 OFFSET $2
        `;
        const result = await this.db.query(query, [limit, offset]);
        return result.rows;
    }

    async getArticleWithAuthor(id) {
        const query = `
            SELECT a.*, u.username as author_name, u.email as author_email 
            FROM articles a 
            JOIN users u ON a.author_id = u.id 
            WHERE a.id = $1
        `;
        const result = await this.db.query(query, [id]);
        return result.rows[0] || null;
    }
}

module.exports = ArticleRepository;
