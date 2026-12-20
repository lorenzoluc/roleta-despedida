/**
 * Bachelor Party Roulette - Configuration & Rules
 * Language: English
 * 
 * People Probabilities:
 * - Joao: 30%
 * - Lucas: 30% (Equal to Joao)
 * - Max: 20%
 * - Jefferson: 20%
 * 
 * Action Probabilities:
 * - "No Filter Question" reduced to 5%-8% (rare!)
 * - High-energy actions boosted:
 *   - Joao: Shirt Signing (35%), Selfie (35%), Wedding Advice (22%), No Filter (8%)
 *   - Lucas: Kiss (50%), Selfie (15%), Instagram (15%), Rate (10%), Pick-up (5%), No Filter (5%)
 *   - Max / Jefferson: Kiss (30%), Selfie (20%), Instagram (20%), Rate (15%), Pick-up (10%), No Filter (5%)
 */

// 1. Participants (Wheel 1) - Equal visual slices (90° each)
const SQUAD_PARTICIPANTS = [
    { 
        id: 'joao', 
        name: 'Joao', 
        role: 'The Groom', 
        color: '#FFD700', 
        textColor: '#1A120B'
    },
    { 
        id: 'lucas', 
        name: 'Lucas', 
        role: 'Single', 
        color: '#00D2D3', 
        textColor: '#0A2540'
    },
    { 
        id: 'max', 
        name: 'Max', 
        role: 'Single', 
        color: '#FF4757', 
        textColor: '#FFFFFF'
    },
    { 
        id: 'jefferson', 
        name: 'Jefferson', 
        role: 'Single', 
        color: '#2ED573', 
        textColor: '#0B291B'
    }
];

// 2. Actions (Wheel 2) - Equal visual slices (45° each)
const ALL_ACTIONS = [
    // Groom Exclusive Actions
    {
        id: 'shirt_signing',
        name: 'Shirt Signing',
        shortName: 'Shirt Signing',
        color: '#F59E0B',
        textColor: '#1A120B',
        allowedFor: ['joao'],
        simpleText: (person) => `Shirt signing with ${person}`
    },
    {
        id: 'wedding_advice',
        name: 'Wedding Advice',
        shortName: 'Advice',
        color: '#8B5CF6',
        textColor: '#FFFFFF',
        allowedFor: ['joao'],
        simpleText: (person) => `Wedding advice for ${person}`
    },

    // Valid for Everyone
    {
        id: 'selfie',
        name: 'Selfie',
        shortName: 'Selfie',
        color: '#EC4899',
        textColor: '#FFFFFF',
        allowedFor: ['joao', 'lucas', 'max', 'jefferson'],
        simpleText: (person) => `Selfie with ${person}`
    },
    {
        id: 'no_filter',
        name: 'No Filter Question',
        shortName: 'No Filter',
        color: '#EF4444',
        textColor: '#FFFFFF',
        allowedFor: ['joao', 'lucas', 'max', 'jefferson'],
        simpleText: (person) => `No filter question with ${person}`
    },

    // Single Guys Exclusive (Lucas, Max, Jefferson)
    {
        id: 'kiss',
        name: 'Kiss',
        shortName: 'Kiss',
        color: '#D946EF',
        textColor: '#FFFFFF',
        allowedFor: ['lucas', 'max', 'jefferson'],
        simpleText: (person) => `Kiss with ${person}`
    },
    {
        id: 'instagram',
        name: 'Instagram',
        shortName: 'Instagram',
        color: '#3B82F6',
        textColor: '#FFFFFF',
        allowedFor: ['lucas', 'max', 'jefferson'],
        simpleText: (person) => `Instagram swap with ${person}`
    },
    {
        id: 'rate_person',
        name: 'Rate (0 to 10)',
        shortName: 'Rate (0-10)',
        color: '#10B981',
        textColor: '#FFFFFF',
        allowedFor: ['lucas', 'max', 'jefferson'],
        simpleText: (person) => `Rate ${person} from 0 to 10`
    },
    {
        id: 'pickup_line',
        name: 'Pick-up Line',
        shortName: 'Pick-up Line',
        color: '#F97316',
        textColor: '#FFFFFF',
        allowedFor: ['lucas', 'max', 'jefferson'],
        simpleText: (person) => `Pick-up line with ${person}`
    }
];

/**
 * Weighted draw function
 */
function sortearDestino() {
    // 1. Draw Participant:
    // Joao: 30% | Lucas: 30% (EQUAL) | Max: 20% | Jefferson: 20%
    const randPerson = Math.random();
    let selectedParticipant = null;

    if (randPerson < 0.30) {
        selectedParticipant = SQUAD_PARTICIPANTS[0]; // Joao (30%)
    } else if (randPerson < 0.60) {
        selectedParticipant = SQUAD_PARTICIPANTS[1]; // Lucas (30%)
    } else if (randPerson < 0.80) {
        selectedParticipant = SQUAD_PARTICIPANTS[2]; // Max (20%)
    } else {
        selectedParticipant = SQUAD_PARTICIPANTS[3]; // Jefferson (20%)
    }

    // 2. Draw Action for the selected participant
    let selectedAction = null;

    if (selectedParticipant.id === 'joao') {
        // Joao: Shirt Signing (35%), Selfie (35%), Wedding Advice (22%), No Filter (8%)
        const randAction = Math.random();
        if (randAction < 0.35) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'shirt_signing');
        } else if (randAction < 0.70) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'selfie');
        } else if (randAction < 0.92) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'wedding_advice');
        } else {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'no_filter'); // Only 8%
        }
    } else if (selectedParticipant.id === 'lucas') {
        // Lucas: Kiss (50%), Selfie (15%), Instagram (15%), Rate (10%), Pick-up (5%), No Filter (5%)
        const randAction = Math.random();
        if (randAction < 0.50) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'kiss'); // 50%
        } else if (randAction < 0.65) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'selfie'); // 15%
        } else if (randAction < 0.80) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'instagram'); // 15%
        } else if (randAction < 0.90) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'rate_person'); // 10%
        } else if (randAction < 0.95) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'pickup_line'); // 5%
        } else {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'no_filter'); // Only 5%
        }
    } else {
        // Max & Jefferson: Kiss (30%), Selfie (20%), Instagram (20%), Rate (15%), Pick-up (10%), No Filter (5%)
        const randAction = Math.random();
        if (randAction < 0.30) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'kiss'); // 30%
        } else if (randAction < 0.50) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'selfie'); // 20%
        } else if (randAction < 0.70) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'instagram'); // 20%
        } else if (randAction < 0.85) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'rate_person'); // 15%
        } else if (randAction < 0.95) {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'pickup_line'); // 10%
        } else {
            selectedAction = ALL_ACTIONS.find(a => a.id === 'no_filter'); // Only 5%
        }
    }

    return {
        participant: selectedParticipant,
        action: selectedAction,
        displayText: selectedAction.simpleText(selectedParticipant.name)
    };
}
