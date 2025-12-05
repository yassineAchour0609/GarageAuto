const Voiture = require('../models/voiture');

// Définition complète du workflow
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
    FINIR_MAINTENANCE: 'a_vendre',
    METTRE_EN_VENTE: 'a_vendre'
  },
  a_vendre: {
    VENDRE_CLIENT: 'vendue'
  },
  vendue: {},
  refusee: {} 
};

exports.transitionVoiture = async (voitureId, event) => {
  console.log(`🔄 Transition demandée: ${event} pour voiture ${voitureId}`);
  
  const voiture = await Voiture.findById(voitureId);
  
  if (!voiture) {
    throw new Error('Voiture introuvable');
  }

  const currentState = voiture.etat;
  console.log(`📍 État actuel: "${currentState}" (type: ${typeof currentState})`);
  console.log(`📍 États disponibles:`, Object.keys(WORKFLOW_TRANSITIONS));

  // Nettoyer l'état (enlever espaces, etc.)
  const cleanState = currentState ? currentState.trim() : '';

  // Vérifier si l'état actuel existe
  if (!WORKFLOW_TRANSITIONS[cleanState]) {
    throw new Error(
      `État invalide: '${currentState}'. États valides: ${Object.keys(WORKFLOW_TRANSITIONS).join(', ')}`
    );
  }

  // Vérifier si la transition est autorisée
  const possibleTransitions = WORKFLOW_TRANSITIONS[cleanState];
  const newState = possibleTransitions[event];

  if (!newState) {
    const allowedEvents = Object.keys(possibleTransitions);
    
    // Si c'est un état final, message spécial
    if (allowedEvents.length === 0) {
      throw new Error(
        `État final atteint : Aucune transition possible depuis l'état '${cleanState}'`
      );
    }
    
    throw new Error(
      `Transition impossible : Action '${event}' non autorisée depuis l'état '${cleanState}'. ` +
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
