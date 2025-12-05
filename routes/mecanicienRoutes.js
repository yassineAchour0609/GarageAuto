const router = require('express').Router();
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const mecanicienCtrl = require('../controllers/mecanicienController');


router.get('/dashboard', 
    authMiddleware, 
    roleMiddleware(['mecanicien']), 
    mecanicienCtrl.getDashboard
);

module.exports = router;