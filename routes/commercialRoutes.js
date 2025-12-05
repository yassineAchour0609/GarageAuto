const router = require('express').Router();
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const uploadMiddleware = require('../middlewares/upload');
const commercialCtrl = require('../controllers/commercialController');
const voitureCtrl = require('../controllers/voitureController');

router.get('/dashboard', 
    authMiddleware, 
    roleMiddleware(['commercial']), 
    commercialCtrl.getDashboard
);

router.get('/voitures', 
    authMiddleware, 
    roleMiddleware(['commercial']), 
    commercialCtrl.getMesVoitures
);

router.post('/voitures/proposer', 
    authMiddleware, 
    roleMiddleware(['commercial']), 
    uploadMiddleware.single('image'), 
    voitureCtrl.proposer
);

module.exports = router;