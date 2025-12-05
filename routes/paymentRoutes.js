const router = require('express').Router();
const paymentCtrl = require('../controllers/paymentController');

router.post('/create-checkout', paymentCtrl.createCheckout);
router.post('/create-payment-sheet', paymentCtrl.createPaymentSheet);
router.post('/verify-mobile-payment', paymentCtrl.verifyMobilePayment);
router.post('/webhook', paymentCtrl.webhook);

router.get('/success', paymentCtrl.success);
router.get('/cancel', paymentCtrl.cancel);

module.exports = router;
