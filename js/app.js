import { getState, updateState } from './state.js';
import * as components from './components.js';

// Global reference
const appContainer = document.getElementById('app');

function render() {
    const state = getState();
    appContainer.innerHTML = ''; // Clear existing

    if (!state.user) {
        // Show Login Screen
        appContainer.appendChild(components.createLoginScreen());
    } else if (!state.onboardingComplete) {
        // Show Onboarding Screen
        appContainer.appendChild(components.createOnboardingScreen(state));
    } else {
        // Show Dashboard
        appContainer.appendChild(components.createDashboard(state));
        
        // Initialize graphs and engagements after DOM update
        setTimeout(() => {
            if (window.initCharts) window.initCharts(state);
            if (window.initEngagementTracker) window.initEngagementTracker();
        }, 100);
    }
}

// Listen for state changes
window.addEventListener('stateChanged', render);

// Handle routing/navigation within the app 
// For this SPA, we just use DOM replacement via specific render functions

// Initial render
document.addEventListener('DOMContentLoaded', () => {
    render();
});

// App instance exposes navigation functions
export const navigateTo = (view, payload = {}) => {
    appContainer.innerHTML = '';
    const state = getState();
    
    switch(view) {
        case 'quiz':
            appContainer.appendChild(components.createQuizScreen(payload.subject, payload.topic));
            break;
        case 'study-session':
            appContainer.appendChild(components.createStudySession(payload));
            break;
        default:
            render(); // fallback to default routing
    }
};
