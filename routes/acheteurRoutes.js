const router = require('express').Router();
const authMiddleware = require('../middlewares/authMiddleware');
const acheteurCtrl = require('../controllers/acheteurController');

// Routes PUBLIQUES (sans authentification)
router.post('/register', acheteurCtrl.register);      // Inscription
router.post('/login', acheteurCtrl.login);            // Connexion

// Routes PROTÉGÉES (avec authentification)
router.use(authMiddleware);

// Routes CRUD acheteurs
router.post('/', acheteurCtrl.create);         
router.get('/', acheteurCtrl.getAll);              
router.get('/:id', acheteurCtrl.getOne);              
router.put('/:id', acheteurCtrl.update);                 
router.delete('/:id', acheteurCtrl.delete);              

// Routes spécifiques
router.post('/:id/acheter', acheteurCtrl.acheterVoiture);
router.get('/:id/stats', acheteurCtrl.getStats);        

module.exports = router;