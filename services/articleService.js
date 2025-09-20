const { Article } = require('../models/Article');
const ArticleRepository = require('../repositories/ArticleRepository');

class ArticleService {
    constructor(database) {
        this.articleRepository = new ArticleRepository(database);
    }

    async findAll(limit = 20, offset = 0) {
        const articlesData = await this.articleRepository.findPublishedArticles(limit, offset);
        return articlesData.map(data => this.mapToArticle(data));
    }

    async findById(id) {
        const articleData = await this.articleRepository.getArticleWithAuthor(id);
        return articleData ? this.mapToArticle(articleData) : null;
    }

    async findByAuthor(authorId, limit = null, offset = null) {
        const articlesData = await this.articleRepository.findByAuthor(authorId, limit, offset);
        return articlesData.map(data => this.mapToArticle(data));
    }

    async create(articleData) {
        const dbData = {
            nom: articleData.nom,
            description: articleData.description,
            prix: articleData.prix,
            date_publication: articleData.datePublication || new Date(),
            author_id: articleData.authorId
        };

        const createdData = await this.articleRepository.create(dbData);
        return this.mapToArticle(createdData);
    }

    async update(id, updateData) {
        const dbUpdateData = {};

        if (updateData.nom) dbUpdateData.nom = updateData.nom;
        if (updateData.description) dbUpdateData.description = updateData.description;
        if (updateData.prix) dbUpdateData.prix = updateData.prix;
        if (updateData.datePublication) dbUpdateData.date_publication = updateData.datePublication;

        const updatedData = await this.articleRepository.update(id, dbUpdateData);
        if (!updatedData) {
            throw new Error('Article non trouvé');
        }

        return this.mapToArticle(updatedData);
    }

    async delete(id) {
        const deletedData = await this.articleRepository.delete(id);
        if (!deletedData) {
            throw new Error('Article non trouvé');
        }
        return this.mapToArticle(deletedData);
    }

    async search(query, limit = 20, offset = 0) {
        const articlesData = await this.articleRepository.search(query, limit, offset);
        return articlesData.map(data => this.mapToArticle(data));
    }

    // Mapper les données de la base vers le modèle Article
    mapToArticle(articleData) {
        const article = new Article(
            articleData.id,
            articleData.nom,
            articleData.description,
            articleData.prix,
            articleData.date_publication,
            articleData.author_id
        );

        // Ajouter les métadonnées
        article.createdAt = articleData.created_at;
        article.updatedAt = articleData.updated_at;

        // Ajouter les infos de l'auteur si disponibles
        if (articleData.author_name) {
            article.authorName = articleData.author_name;
        }

        return article;
    }
}

module.exports = ArticleService;

