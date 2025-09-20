class User {
    constructor(id, username, email, password, createdAt = new Date()) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password; // En production, toujours hasher !
        this.createdAt = createdAt;
    }

    toSafeObject() {
        const { password, ...safeUser } = this;
        return safeUser;
    }
}

module.exports = { User }