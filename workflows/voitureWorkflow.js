const Voiture = require('../models/voiture');

// Définition manuelle du workflow (plus simple et fiable)
const WORKFLOW_TRANSITIONS = {
  proposee: {
    VALIDER_MECANICIEN: 'validee',
    REFUSER_MECANICIEN: 'refusee'
  },
  validee: {
    ACHETER_MANAGER: 'achetee'
  },
  achetee: {
    COMMENCER_MAINTENANCE: 'en_maintenance',
    METTRE_EN_VENTE: 'a_vendre'
  },
  en_maintenance: {
    FINIR_MAINTENANCE: 'a_vendre'
  },
  a_vendre: {
    VENDRE_CLIENT: 'vendue'
  }
};

exports.transitionVoiture = async (voitureId, event) => {
  console.log(`🔄 Transition demandée: ${event} pour voiture ${voitureId}`);
  
  const voiture = await Voiture.findById(voitureId);
  
  if (!voiture) {
    throw new Error('Voiture introuvable');
  }

  const currentState = voiture.etat;
  console.log(`📍 État actuel: ${currentState}`);

  // Vérifier si l'état actuel existe
  if (!WORKFLOW_TRANSITIONS[currentState]) {
    throw new Error(`État invalide: '${currentState}'`);
  }

  // Vérifier si la transition est autorisée
  const possibleTransitions = WORKFLOW_TRANSITIONS[currentState];
  const newState = possibleTransitions[event];

  if (!newState) {
    const allowedEvents = Object.keys(possibleTransitions);
    throw new Error(
      `Transition impossible : Action '${event}' non autorisée depuis l'état '${currentState}'. ` +
      `Actions autorisées: ${allowedEvents.join(', ')}`
    );
  }

  console.log(`➡️  Transition vers: ${newState}`);

  // Appliquer la logique métier
  if (event === 'VALIDER_MECANICIEN') {
    voiture.statut_validation_mecanicien = 'validee';
  } else if (event === 'REFUSER_MECANICIEN') {
    voiture.statut_validation_mecanicien = 'refusee';
  } else if (event === 'ACHETER_MANAGER') {
    voiture.achetee_par_manager = true;
  }

  voiture.etat = newState;
  await voiture.save();
  
  console.log(`✅ Voiture ${voitureId} sauvegardée avec état: ${voiture.etat}`);

  return voiture;
};
