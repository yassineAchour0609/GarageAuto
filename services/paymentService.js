const stripe = require('../config/stripe');
const Acheteur = require('../models/acheteur');
const Voiture = require('../models/voiture');
const workflowService = require('./workflowService');

exports.createCheckoutSession = async (acheteurId, voitureId) => {
  const acheteur = await Acheteur.findById(acheteurId);
  const voiture = await Voiture.findById(voitureId)
    .populate('proposePar', 'nom prenom');

  if (!acheteur) throw new Error('Acheteur introuvable');
  if (!voiture || voiture.etat !== 'a_vendre') {
    throw new Error('Voiture non disponible');
  }

  const baseUrl = process.env.BASE_URL;
  if (!baseUrl) {
    throw new Error('BASE_URL non défini dans .env');
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    customer_email: acheteur.email,
    line_items: [{
      price_data: {
        currency: 'eur',
        product_data: {
          name: `${voiture.marque} ${voiture.modele}`,
          description: voiture.description || 'Voiture d\'occasion',
          images: voiture.imageUrl
            ? [`${baseUrl}${voiture.imageUrl}`]
            : []
        },
        unit_amount: Math.round(voiture.prix_vente * 100)
      },
      quantity: 1
    }],
    metadata: {
      acheteur_id: acheteurId,
      voiture_id: voitureId
    },
    success_url: `${baseUrl}/paiement/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/paiement/cancel`
  });

  return session;
};

exports.verifyPayment = async (sessionId) => {
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status !== 'paid') {
    throw new Error('Paiement non confirmé');
  }

  const { acheteur_id, voiture_id } = session.metadata;

  const acheteur = await Acheteur.findById(acheteur_id);
  const voiture = await Voiture.findById(voiture_id);

  if (!acheteur || !voiture) {
    throw new Error('Acheteur ou voiture introuvable');
  }

  if (voiture.etat !== 'a_vendre') {
    throw new Error(`Impossible de vendre: voiture à l'état '${voiture.etat}'`);
  }

  acheteur.achats.push({
    voiture_id: voiture._id,
    prix_achat: voiture.prix_vente,
    date_achat: new Date(),
    payment_intent_id: session.payment_intent
  });

  acheteur.totalDepense += voiture.prix_vente;
  voiture.acheteur_id = acheteur._id;

  await acheteur.save();

  try {
    await workflowService.transitionVoiture(voiture_id, 'VENDRE_CLIENT');
    console.log(`✅ Voiture ${voiture_id} vendue via workflow`);
  } catch (err) {
    console.error(`Erreur workflow vente:`, err.message);
    throw new Error(`Impossible de finaliser la vente: ${err.message}`);
  }

  const voitureVendue = await Voiture.findById(voiture_id);

  return { acheteur, voiture: voitureVendue, session };
};

exports.handleWebhook = async (payload, signature) => {
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, endpointSecret);
  } catch (err) {
    throw new Error(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      await exports.verifyPayment(session.id);
      break;
    case 'payment_intent.succeeded':
      console.log('Paiement réussi:', event.data.object.id);
      break;
    case 'payment_intent.payment_failed':
      console.log('Paiement échoué:', event.data.object.id);
      break;
    default:
      console.log(`Event non géré: ${event.type}`);
  }

  return { received: true };
};

exports.createMobilePaymentSheet = async (acheteurId, voitureId) => {
  const acheteur = await Acheteur.findById(acheteurId);
  const voiture = await Voiture.findById(voitureId);

  if (!acheteur || !voiture) throw new Error('Introuvable');
  if (voiture.etat !== 'a_vendre') throw new Error('Déjà vendue');

  // 1. Créer ou récupérer un Client Stripe (Customer)
  // Idéalement, sauvez stripeCustomerId dans votre modèle Acheteur pour ne pas le recréer
  let customer;
  if (acheteur.stripeCustomerId) {
      customer = await stripe.customers.retrieve(acheteur.stripeCustomerId);
  } else {
      customer = await stripe.customers.create({ email: acheteur.email, name: acheteur.nom });
      acheteur.stripeCustomerId = customer.id;
      await acheteur.save();
  }

  // 2. Créer une clé éphémère (nécessaire pour le Payment Sheet)
  const ephemeralKey = await stripe.ephemeralKeys.create(
    { customer: customer.id },
    { apiVersion: '2023-10-16' } // Utilisez une version récente
  );

  // 3. Créer l'intention de paiement (Le montant réel)
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(voiture.prix_vente * 100), // En centimes
    currency: 'eur',
    customer: customer.id,
    automatic_payment_methods: { enabled: true },
    metadata: {
      acheteur_id: acheteurId,
      voiture_id: voitureId,
      type: 'achat_voiture'
    }
  });

  return {
    paymentIntent: paymentIntent.client_secret,
    ephemeralKey: ephemeralKey.secret,
    customer: customer.id,
    publishableKey: process.env.STRIPE_PK // Optionnel si déjà dans l'app
  };
};

// Validation finale côté serveur
exports.verifyPaymentIntent = async (paymentIntentId) => {
  console.log(`🔍 Vérification PaymentIntent: ${paymentIntentId}`);
  
  const intent = await stripe.paymentIntents.retrieve(paymentIntentId);

  if (intent.status !== 'succeeded') {
    throw new Error('Paiement non validé');
  }
  
  const { voiture_id, acheteur_id } = intent.metadata;
  
  if (!voiture_id || !acheteur_id) {
    throw new Error('Métadonnées manquantes dans le PaymentIntent');
  }

  const acheteur = await Acheteur.findById(acheteur_id);
  const voiture = await Voiture.findById(voiture_id);

  if (!acheteur || !voiture) {
    throw new Error('Acheteur ou voiture introuvable');
  }

  // Vérifier l'état
  if (voiture.etat !== 'a_vendre') {
    throw new Error(`Impossible de vendre: voiture à l'état '${voiture.etat}'`);
  }

  // Enregistrer l'achat
  acheteur.achats.push({
    voiture_id: voiture._id,
    prix_achat: voiture.prix_vente,
    date_achat: new Date(),
    payment_intent_id: paymentIntentId
  });

  acheteur.totalDepense += voiture.prix_vente;
  voiture.acheteur_id = acheteur._id;

  await acheteur.save();

  try {
    await workflowService.transitionVoiture(voiture_id, 'VENDRE_CLIENT');
    console.log(`✅ Voiture ${voiture_id} vendue via PaymentIntent`);
  } catch (err) {
    console.error(`❌ Erreur workflow vente:`, err.message);
    throw new Error(`Impossible de finaliser la vente: ${err.message}`);
  }

  const voitureVendue = await Voiture.findById(voiture_id);

  return { 
    message: 'Voiture vendue avec succès', 
    acheteur, 
    voiture: voitureVendue 
  };
};