var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const cors = require('cors');

// Import de la configuration de base de données et initialisation
const { database, initializeDatabase } = require('./config/database');
const { initializeDatabase: initDB } = require('./scripts/initDatabase');

var app = express();

// Middleware CORS
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};
app.use(cors(corsOptions));

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// Import des routes
const authRoutes = require('./routes/authRoute');
const articleRoutes = require('./routes/articleRoute');

// Middleware de base
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Route de santé (avant les autres routes pour un accès rapide)
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'articles-api',
    database: 'connected'
  });
});

// Montage des routes API
app.use('/api/auth', authRoutes);
app.use('/api/articles', articleRoutes);

// Route par défaut pour info API
app.get('/api', (req, res) => {
  res.json({
    message: 'Articles API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      articles: '/api/articles',
      health: '/health'
    }
  });
});

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// Middleware de gestion d'erreurs personnalisé pour les erreurs de base de données
app.use(function(err, req, res, next) {
  console.error('Erreur:', err);

  // Erreur de base de données
  if (err.code && err.code.startsWith('23')) {
    return res.status(400).json({
      error: 'Erreur de données',
      message: 'Violation de contrainte de base de données'
    });
  }

  // Erreur JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Token invalide'
    });
  }

  // Erreur de token expiré
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token expiré'
    });
  }

  // Pour les requêtes API, retourner JSON
  if (req.path.startsWith('/api/')) {
    return res.status(err.status || 500).json({
      error: 'Erreur serveur',
      message: process.env.NODE_ENV === 'development' ? err.message : 'Erreur interne'
    });
  }

  // Pour les autres routes, utiliser le rendu d'erreur par défaut
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

// Initialisation de la base de données au démarrage
async function startServer() {
  try {
    console.log('Démarrage du serveur...');

    // Initialiser la base de données
    await initDB();

    console.log('Base de données initialisée');
    console.log('Serveur prêt à recevoir des connexions');

  } catch (error) {
    console.error('Erreur lors du démarrage:', error);
    process.exit(1);
  }
}

// Gestion propre de la fermeture
process.on('SIGINT', async () => {
  console.log('Fermeture gracieuse...');
  try {
    await database.close();
    console.log('Connexions à la base fermées');
    process.exit(0);
  } catch (error) {
    console.error('Erreur lors de la fermeture:', error);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  console.log('Signal SIGTERM reçu, fermeture...');
  try {
    await database.close();
    process.exit(0);
  } catch (error) {
    console.error('Erreur lors de la fermeture:', error);
    process.exit(1);
  }
});

// Initialiser la base de données
startServer();

module.exports = app;