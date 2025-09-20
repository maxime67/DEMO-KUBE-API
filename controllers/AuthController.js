class AuthController {
    constructor(userService, jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    async login(req, res) {
        try {
            const { username, password } = req.body;

            if (!username || !password) {
                return res.status(400).json({
                    error: "Username et password requis"
                });
            }

            const user = await this.userService.authenticate(username, password);
            if (!user) {
                return res.status(401).json({
                    error: "Identifiants invalides"
                });
            }

            const token = this.jwtService.generateToken(user);

            res.json({
                message: "Connexion réussie",
                token,
                user: user.toSafeObject()
            });
        } catch (error) {
            res.status(500).json({
                error: "Erreur serveur lors de l'authentification"
            });
        }
    }

    async register(req, res) {
        try {
            const { username, email, password } = req.body;

            if (!username || !email || !password) {
                return res.status(400).json({
                    error: "Username, email et password requis"
                });
            }

            const existingUser = await this.userService.findByUsername(username);
            if (existingUser) {
                return res.status(409).json({
                    error: "Nom d'utilisateur déjà pris"
                });
            }

            const user = await this.userService.createUser(username, email, password);

            res.status(201).json({
                message: "Utilisateur créé avec succès",
                user: user.toSafeObject()
            });
        } catch (error) {
            res.status(500).json({
                error: "Erreur serveur lors de la création du compte"
            });
        }
    }
}

module.exports =  AuthController