const router = require('express').Router();
const voitureCtrl = require('../controllers/voitureController');
const maintenanceCtrl = require('../controllers/maintenanceController');
const auth = require('../middlewares/authMiddleware');
const role = require('../middlewares/roleMiddleware');
const upload = require('../middlewares/upload');

router.get('/totalVoitures', voitureCtrl.getTotalVoitures);

router.post('/:id/maintenance', auth, role(['mecanicien']), maintenanceCtrl.createFromVoiture);

router.post('/proposer', auth, role(['commercial']), upload.single('image'), voitureCtrl.proposer);
router.post('/:id/valider', auth, role(['mecanicien']), voitureCtrl.valider);

router.put('/:id/acheter', auth, role(['manager']), voitureCtrl.acheter);
router.put('/:id/maintenance', auth, role(['mecanicien']), voitureCtrl.maintenance);
router.post('/:id/mettreEnVente', auth, role(['admin']), voitureCtrl.mettreEnVente);
router.delete('/:id', auth, role(['admin']), voitureCtrl.remove);
router.post('/:id/acheter', auth, role(['manager']), voitureCtrl.acheter);

// Routes GET génériques après
router.get('/', voitureCtrl.getAll);
router.get('/:id', voitureCtrl.getOne);

module.exports = router;