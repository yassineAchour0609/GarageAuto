const router = require('express').Router();
const maintenanceCtrl = require('../controllers/maintenanceController');
const auth = require('../middlewares/authMiddleware');
const role = require('../middlewares/roleMiddleware');

/**
 * Maintenance
 */
router.post('/', auth, role(['mecanicien']), maintenanceCtrl.create);
router.get('/', maintenanceCtrl.getAll);
router.get('/:id', maintenanceCtrl.getOne);

module.exports = router;
