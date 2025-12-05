// userRoutes.js
const router = require('express').Router();
const userCtrl = require('../controllers/userController');
const auth = require('../middlewares/authMiddleware');
const role = require('../middlewares/roleMiddleware');

router.get('/', auth, role(['admin']), userCtrl.getAll);
router.get('/:id', auth, userCtrl.getOne);
router.put('/:id', auth, userCtrl.update);
router.delete('/:id', auth, role(['admin']), userCtrl.remove);

module.exports = router;
