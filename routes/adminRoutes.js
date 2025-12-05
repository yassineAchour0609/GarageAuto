const router = require('express').Router();
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const userCtrl = require('../controllers/userController');

router.get('/dashboard', authMiddleware, roleMiddleware(['admin']), userCtrl.getDashboardAdmin);

module.exports = router;
