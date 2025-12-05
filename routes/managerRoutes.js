const router = require('express').Router();
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const managerCtrl = require('../controllers/managerController');

router.get('/dashboard', 
    authMiddleware, 
    roleMiddleware(['manager']), 
    managerCtrl.getDashboard
);

module.exports = router;
