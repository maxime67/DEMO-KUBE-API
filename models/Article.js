class Article {
    constructor(id, nom, description, prix, datePublication = new Date(), authorId) {
        this.id = id;
        this.nom = nom;
        this.description = description;
        this.prix = prix;
        this.datePublication = datePublication;
        this.authorId = authorId;
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }

    validate() {
        const errors = [];

        if (!this.nom || this.nom.trim().length === 0) {
            errors.push("Le nom est requis");
        }

        if (!this.description || this.description.trim().length === 0) {
            errors.push("La description est requise");
        }

        if (!this.prix || this.prix <= 0) {
            errors.push("Le prix doit être supérieur à 0");
        }

        return errors;
    }
}

module.exports =  new Article()