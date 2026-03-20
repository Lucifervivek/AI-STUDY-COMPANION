/**
 * AI State Management
 * Simulates a backend memory for the AI Companion
 */

const STORAGE_KEY = 'ai_study_companion_state';

// Default initial state
const initialState = {
    user: null, // { name, email, grade_level }
    onboardingComplete: false,
    subjects: [], // Array of { id, name, topics: [] }
    exams: [], // Array of { subjectId, date }
    studyPlan: [], // Auto-generated schedule
    history: {
        quizzes: [], // { date, subjectId, topic, score, timeSpent }
        engagementData: [] // Track focus vs idle periods
    },
    aiMemories: {
        weakSubjects: [],
        forgettingPredictions: [] // { topic, datePredictedToForget }
    }
};

export const getState = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : initialState;
};

export const updateState = (updaterFn) => {
    const currentState = getState();
    const newState = updaterFn(currentState);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    
    // Dispatch an event so UI can react
    window.dispatchEvent(new CustomEvent('stateChanged', { detail: newState }));
    return newState;
};

export const clearState = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
};
