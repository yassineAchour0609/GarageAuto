const paymentService = require('../services/paymentService');

exports.createCheckout = async (req, res) => {
  try {
    const { acheteur_id, voiture_id } = req.body;

    const session = await paymentService.createCheckoutSession(
      acheteur_id,
      voiture_id
    );

    res.json({
      url: session.url,
      sessionId: session.id
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.success = async (req, res) => {
  try {
    const { session_id } = req.query;

    const { acheteur, voiture, session } =
      await paymentService.verifyPayment(session_id);

    res.json({
      message: 'Paiement effectué avec succès !',
      acheteur,
      voiture,
      session
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.cancel = async (req, res) => {
  res.json({
    message: 'Paiement annulé. Vous pouvez réessayer.'
  });
};

exports.createPaymentSheet = async (req, res) => {
  try {
    const { acheteur_id, voiture_id } = req.body;

    const paymentData = await paymentService.createMobilePaymentSheet(
      acheteur_id, 
      voiture_id
    );

    res.json(paymentData);
  } catch (err) {
    console.error("Erreur createPaymentSheet:", err);
    res.status(400).json({ error: err.message });
  }
};

exports.verifyMobilePayment = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    const result = await paymentService.verifyPaymentIntent(paymentIntentId);
    
    res.json({ success: true, ...result });
  } catch (err) {
    console.error("Erreur verifyMobilePayment:", err);
    res.status(400).json({ error: err.message });
  }
};

exports.webhook = async (req, res) => {
  const signature = req.headers['stripe-signature'];
  try {
    await paymentService.handleWebhook(req.body, signature);
    res.json({ received: true });
  } catch (err) {
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
};