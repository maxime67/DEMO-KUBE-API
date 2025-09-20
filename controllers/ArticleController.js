class ArticleController {
    constructor(articleService) {
        this.articleService = articleService;
    }

    async getAll(req, res) {
        try {
            const articles = await this.articleService.findAll();
            res.json(articles);
        } catch (error) {
            res.status(500).json({
                error: "Erreur lors de la récupération des articles"
            });
        }
    }

    async getById(req, res) {
        try {
            const { id } = req.params;
            const article = await this.articleService.findById(parseInt(id));

            if (!article) {
                return res.status(404).json({
                    error: "Article non trouvé"
                });
            }

            res.json(article);
        } catch (error) {
            res.status(500).json({
                error: "Erreur lors de la récupération de l'article"
            });
        }
    }

    async create(req, res) {
        try {
            const { nom, description, prix, datePublication } = req.body;
            const authorId = req.user.id; // Vient du middleware d'auth

            const article = new Article(null, nom, description, prix, datePublication, authorId);
            const errors = article.validate();

            if (errors.length > 0) {
                return res.status(400).json({
                    error: "Données invalides",
                    details: errors
                });
            }

            const createdArticle = await this.articleService.create(article);

            res.status(201).json({
                message: "Article créé avec succès",
                article: createdArticle
            });
        } catch (error) {
            res.status(500).json({
                error: "Erreur lors de la création de l'article"
            });
        }
    }

    async update(req, res) {
        try {
            const { id } = req.params;
            const { nom, description, prix, datePublication } = req.body;
            const authorId = req.user.id;

            const existingArticle = await this.articleService.findById(parseInt(id));
            if (!existingArticle) {
                return res.status(404).json({
                    error: "Article non trouvé"
                });
            }

            // Vérifier que l'utilisateur est l'auteur
            if (existingArticle.authorId !== authorId) {
                return res.status(403).json({
                    error: "Non autorisé à modifier cet article"
                });
            }

            const updatedData = { nom, description, prix, datePublication };
            const updatedArticle = await this.articleService.update(parseInt(id), updatedData);

            res.json({
                message: "Article mis à jour avec succès",
                article: updatedArticle
            });
        } catch (error) {
            res.status(500).json({
                error: "Erreur lors de la mise à jour de l'article"
            });
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;
            const authorId = req.user.id;

            const existingArticle = await this.articleService.findById(parseInt(id));
            if (!existingArticle) {
                return res.status(404).json({
                    error: "Article non trouvé"
                });
            }

            // Vérifier que l'utilisateur est l'auteur
            if (existingArticle.authorId !== authorId) {
                return res.status(403).json({
                    error: "Non autorisé à supprimer cet article"
                });
            }

            await this.articleService.delete(parseInt(id));

            res.json({
                message: "Article supprimé avec succès"
            });
        } catch (error) {
            res.status(500).json({
                error: "Erreur lors de la suppression de l'article"
            });
        }
    }
}

module.exports = ArticleController