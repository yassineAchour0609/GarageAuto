require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser'); // Pour stocker le token si besoin

// Routes
const authRoutes = require('./routes/authRoutes');
const voitureRoutes = require('./routes/voitureRoutes');
const userRoutes = require('./routes/userRoutes');
const maintenanceRoutes = require('./routes/maintenanceRoutes');
const adminRoutes = require('./routes/adminRoutes');
const mecanicienRoutes = require('./routes/mecanicienRoutes');
const commercialRoutes = require('./routes/commercialRoutes');
const managerRoutes = require('./routes/managerRoutes');
const acheteurRoutes = require('./routes/acheteurRoutes');
const paymentRoutes = require('./routes/paymentRoutes');


// Swagger
const { swaggerUi, swaggerSpec } = require('./config/swagger');

const app = express();
app.post('/paiement/webhook', 
  express.raw({ type: 'application/json' }), 
  paymentRoutes
);
// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// Configuration EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Logger simple
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes API
app.use('/auth', authRoutes);
app.use('/voitures', voitureRoutes);
app.use('/users', userRoutes);
app.use('/maintenance', maintenanceRoutes);
app.use('/acheteurs', acheteurRoutes);
app.use('/paiement', paymentRoutes);

// Routes pour les pages EJS
app.get('/', (req, res) => {
  res.redirect('/auth/login');
});

app.get('/login', (req, res) => {
  res.render('auth/login', { error: null, success: null });
});

// Dashboard Admin et autres dashboards via adminRoutes
app.use('/admin', adminRoutes);
app.use('/mecanicien', mecanicienRoutes);
app.use('/commercial', commercialRoutes);
app.use('/manager', managerRoutes);
// Port
const PORT = process.env.PORT || 8084;

// Connexion MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => console.error('❌ MongoDB connection error', err));
