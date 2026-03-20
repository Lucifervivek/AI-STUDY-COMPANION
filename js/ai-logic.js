import { getState, updateState } from './state.js';

/**
 * Initializes charts on the Dashboard
 */
window.initCharts = (state) => {
    const ctx = document.getElementById('performanceChart');
    if (!ctx) return;
    
    const quizzes = (state.history && state.history.quizzes) ? state.history.quizzes : [];
    const threshold = 5;

    if (quizzes.length < threshold) {
        // Show locked state if not enough data
        const parent = ctx.parentElement;
        if (parent) {
            parent.innerHTML = `
                <div style="height: 300px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; background: rgba(0,0,0,0.2); border-radius: 12px; padding: 2rem; border: 1px dashed rgba(255,255,255,0.1);">
                    <div style="font-size: 2.5rem; margin-bottom: 1rem;">📊</div>
                    <h4 style="margin-bottom: 0.5rem; color: #fff;">Performance Tracking Locked</h4>
                    <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 300px;">
                        Complete at least <b>${threshold} study sessions</b> or quizzes to unlock your AI performance analytics.
                    </p>
                    <div style="margin-top: 1.5rem; width: 100%; max-width: 250px; background: rgba(255,255,255,0.05); height: 8px; border-radius: 4px; overflow: hidden;">
                        <div style="width: ${(quizzes.length / threshold) * 100}%; background: var(--primary-gradient); height: 100%; transition: width 0.5s ease;"></div>
                    </div>
                    <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.5rem;">${quizzes.length} of ${threshold} completed</p>
                </div>
            `;
        }
        return;
    }
    
    // Format data from actual history
    // We'll show the last 7 sessions or pad with zeros if less than 7 but >= threshold
    const labels = quizzes.map((_, i) => `Ssn ${i + 1}`).slice(-7);
    const dataPoints = quizzes.map(q => q.score).slice(-7);
    
    if (labels.length < 7) {
        while (labels.length < 7) {
            labels.unshift(`-`);
            dataPoints.unshift(null);
        }
    }

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Quiz Performance (%)',
                data: dataPoints,
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#d946ef',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                spanGaps: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#e2e8f0' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });
    
    // Initialize Forgetting Curve Evaluator
    evaluateForgettingCurve(state);
};

/**
 * Forgetting Curve Logic
 */
function evaluateForgettingCurve(state) {
    const container = document.getElementById('ai-alert-container');
    if (!container) return;
    
    const quizzes = (state.history && state.history.quizzes) ? state.history.quizzes : [];
    
    // Only show alerts if we have enough data (at least 3 quizzes for specific subjects)
    if (quizzes.length < 3) {
        container.innerHTML = '';
        return;
    }

    // Find a subject where score was lower than 70% or oldest quiz
    const weakQuiz = quizzes.find(q => q.score < 75);
    
    if (weakQuiz) {
        const alertHtml = `
            <div class="glass-panel" style="padding: 0.8rem 1.5rem; display: flex; align-items: center; gap: 1rem; background: var(--warning-gradient); border: none;">
                <span style="font-size: 1.5rem;">⚠️</span>
                <div>
                    <p style="font-weight: 700; margin-bottom: 0.2rem; color: white;">Forgetting Curve Alert</p>
                    <p style="font-size: 0.85rem; color: rgba(255,255,255,0.9);">Our AI predicts you are losing grasp of <b>${weakQuiz.subject}</b>.</p>
                </div>
                <button class="btn btn-secondary" style="padding: 0.4rem 1rem; border: none; background: white; color: #ef4444; margin-left: 1rem;" 
                    onclick="alert('Starting revision quiz for ${weakQuiz.subject}...');">
                    Revise Now
                </button>
            </div>
        `;
        container.innerHTML = alertHtml;
    } else {
        container.innerHTML = '';
    }
}

/**
 * Engagement Analyzer
 * - Detects idle time.
 * - Shows an overlay to check if the user is bored.
 */
export const runEngagementAnalyzer = () => {
    let idleTime = 0;
    const IDLE_LIMIT = 15; // Trigger after 15 seconds of inactivity for this demo (normally longer)
    const overlay = document.getElementById('engagement-overlay');
    
    // Reset timer on interaction
    const resetTimer = () => { idleTime = 0; };
    window.onload = resetTimer;
    document.onmousemove = resetTimer;
    document.onkeypress = resetTimer;
    document.onclick = resetTimer;
    
    // Check every second
    setInterval(() => {
        idleTime++;
        if (idleTime >= IDLE_LIMIT && overlay.classList.contains('hidden')) {
            overlay.classList.remove('hidden');
            
            // Log this engagement drop to state history
            updateState(state => {
                const history = state.history || { engagementData: [] };
                history.engagementData.push({ date: new Date().toISOString(), type: 'idle_triggered' });
                return { ...state, history };
            });
        }
    }, 1000);
    
    // Bind overlay buttons
    document.getElementById('btn-continue').addEventListener('click', () => {
        overlay.classList.add('hidden');
        resetTimer();
    });
    
    document.getElementById('btn-change').addEventListener('click', () => {
        overlay.classList.add('hidden');
        resetTimer();
        alert("AI suggests switching to Biology to refresh your mind.");
    });
    
    document.getElementById('btn-revise').addEventListener('click', () => {
        overlay.classList.add('hidden');
        resetTimer();
        import('./app.js').then(module => {
            module.navigateTo('quiz', { subject: 'Physics', topic: 'Thermodynamics' });
        });
    });
};
