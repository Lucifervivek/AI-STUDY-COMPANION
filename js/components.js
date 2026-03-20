import { updateState, getState } from './state.js';
import { runEngagementAnalyzer } from './ai-logic.js';

/**
 * Creates the login / sign-up screen
 */
export const createLoginScreen = () => {
    const container = document.createElement('div');
    container.className = 'auth-container glass-panel';
    
    container.innerHTML = `
        <div style="text-align: center; margin-bottom: 2rem;">
            <h1 class="text-gradient" style="font-size: 2.5rem; margin-bottom: 0.5rem;">AI Study Buddy</h1>
            <p class="subtitle">Your personalized companion for smarter learning.</p>
        </div>
        
        <form id="login-form">
            <div class="input-group">
                <label for="name">Full Name</label>
                <input type="text" id="name" class="input-field" placeholder="Enter your name" required>
            </div>
            <div class="input-group">
                <label for="email">Email Address</label>
                <input type="email" id="email" class="input-field" placeholder="you@example.com" required>
            </div>
            
            <button type="submit" class="btn btn-primary btn-full" style="margin-top: 1rem;">
                Get Started 🚀
            </button>
        </form>
    `;

    container.querySelector('#login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        
        updateState(state => ({
            ...state,
            user: { name, email },
            onboardingComplete: false
        }));
    });

    return container;
};

/**
 * Creates the multi-step onboarding screen
 */
export const createOnboardingScreen = (state) => {
    const container = document.createElement('div');
    container.className = 'onboarding-container glass-panel';
    
    // We will handle steps locally before pushing to global state
    let currentStep = 1;
    let localData = {
        subjects: [],
        exams: []
    };

    const renderStep = () => {
        container.innerHTML = `
            <div style="text-align: center; margin-bottom: 2rem;">
                <h2>Welcome, ${state.user.name}! Let's set up your profile.</h2>
                <p class="subtitle">Step ${currentStep} of 3</p>
            </div>
            
            <div class="step-indicator">
                <div class="step-dot ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}">1</div>
                <div class="step-dot ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}">2</div>
                <div class="step-dot ${currentStep >= 3 ? 'active' : ''} ${currentStep > 3 ? 'completed' : ''}">3</div>
            </div>
            
            <div id="step-content"></div>
            
            <div style="display: flex; justify-content: space-between; margin-top: 2rem;">
                <button id="btn-back" class="btn btn-secondary ${currentStep === 1 ? 'hidden' : ''}">Back</button>
                <button id="btn-next" class="btn btn-primary" style="margin-left: auto;">
                    ${currentStep === 3 ? 'Complete Setup 🎉' : 'Next Step'}
                </button>
            </div>
        `;

        const contentDiv = container.querySelector('#step-content');
        
        // Step 1: Subjects
        if (currentStep === 1) {
            contentDiv.innerHTML = `
                <h3>What subjects are you studying?</h3>
                <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Select your subjects or enter custom ones.</p>
                
                <div class="subject-grid">
                    ${['Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 'Computer Science'].map(sub => `
                        <div class="subject-card ${localData.subjects.find(s => s.name === sub) ? 'selected' : ''}" data-subject="${sub}">
                            ${sub}
                        </div>
                    `).join('')}
                </div>
                
                <div class="input-group" style="margin-top: 1.5rem;">
                    <label>Add custom subject</label>
                    <div style="display: flex; gap: 0.5rem;">
                        <input type="text" id="custom-subject" class="input-field" placeholder="e.g. Economics">
                        <button id="btn-add-subject" class="btn btn-secondary" type="button">Add</button>
                    </div>
                </div>
                
                <div class="upload-area" id="grade-card-upload" style="margin-top: 2rem;">
                    <div class="upload-icon">📄</div>
                    <h4>Or upload your previous Grade Card</h4>
                    <p class="subtitle">Our AI can extract your weak subjects automatically.</p>
                </div>
            `;
            
            // Event Listeners for Step 1
            const updateSubjectCards = () => renderStep();
            
            contentDiv.querySelectorAll('.subject-card').forEach(card => {
                card.addEventListener('click', () => {
                    const subTarget = card.dataset.subject;
                    if (localData.subjects.find(s => s.name === subTarget)) {
                        localData.subjects = localData.subjects.filter(s => s.name !== subTarget);
                    } else {
                        localData.subjects.push({ id: Date.now().toString() + Math.random(), name: subTarget, topics: [] });
                    }
                    updateSubjectCards(); // Re-render to show selection
                });
            });

            const btnAdd = contentDiv.querySelector('#btn-add-subject');
            btnAdd.addEventListener('click', () => {
                const input = contentDiv.querySelector('#custom-subject');
                if (input.value.trim()) {
                    localData.subjects.push({ id: Date.now().toString(), name: input.value.trim(), topics: [] });
                    updateSubjectCards();
                }
            });
            
            contentDiv.querySelector('#grade-card-upload').addEventListener('click', () => {
                alert("Simulating AI extraction from Grade Card...\nIdentified Subjects: Mathematics (Weak), Physics.");
                localData.subjects.push({ id: 'math', name: 'Mathematics', topics: [] });
                localData.subjects.push({ id: 'phy', name: 'Physics', topics: [] });
                updateSubjectCards();
            });
        }
        
        // Step 2: Syllabus / Topics
        else if (currentStep === 2) {
            contentDiv.innerHTML = `
                <h3>Define your topics</h3>
                <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Upload syllabus or type topics for your subjects so the AI can build a schedule.</p>
                
                ${localData.subjects.map((sub, idx) => `
                    <div class="input-group" style="background: rgba(255,255,255,0.02); padding: 1.5rem; border-radius: 12px; margin-bottom: 1rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                            <h4>${sub.name}</h4>
                            <button class="btn btn-secondary btn-upload-syllabus" data-idx="${idx}" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">Upload Syllabus 📎</button>
                        </div>
                        <input type="text" class="input-field topic-input" data-idx="${idx}" 
                            placeholder="Enter topics comma separated (e.g. Algebra, Calculus)" 
                            value="${sub.topics.join(', ')}">
                    </div>
                `).join('')}
            `;
            
            contentDiv.querySelectorAll('.btn-upload-syllabus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = e.target.dataset.idx;
                    alert("Simulating syllabus parsing...\nExtracted topics successfully.");
                    localData.subjects[idx].topics = ["Topic 1", "Topic 2", "Topic 3"];
                    renderStep(); // Re-render to show topics
                });
            });
            
            // Save topics on change
            contentDiv.querySelectorAll('.topic-input').forEach(input => {
                input.addEventListener('change', (e) => {
                    const idx = e.target.dataset.idx;
                    localData.subjects[idx].topics = e.target.value.split(',').map(t => t.trim()).filter(t => t);
                });
            });
        }
        
        // Step 3: Exam Dates
        else if (currentStep === 3) {
            contentDiv.innerHTML = `
                <h3>When are your exams?</h3>
                <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">This helps the AI perfectly space your revision.</p>
                
                ${localData.subjects.map((sub, idx) => {
                    const existingDate = localData.exams.find(e => e.subjectId === sub.id)?.date || '';
                    return `
                    <div class="input-group">
                        <label>${sub.name} Exam Date</label>
                        <input type="date" class="input-field exam-date-input" data-subid="${sub.id}" value="${existingDate}">
                    </div>
                `}).join('')}
            `;
            
            contentDiv.querySelectorAll('.exam-date-input').forEach(input => {
                input.addEventListener('change', (e) => {
                    const subid = e.target.dataset.subid;
                    const date = e.target.value;
                    const existingIdx = localData.exams.findIndex(e => e.subjectId === subid);
                    if (existingIdx > -1) {
                        localData.exams[existingIdx].date = date;
                    } else {
                        localData.exams.push({ subjectId: subid, date });
                    }
                });
            });
        }

        // Navigation button listeners
        const btnNext = container.querySelector('#btn-next');
        const btnBack = container.querySelector('#btn-back');
        
        // Remove old listeners by cloning (trick) or just seting onclick
        // Using onclick here to avoid multiple event binding issues when re-rendering innerHTML
        btnNext.onclick = () => {
            if (currentStep === 1) {
                if (localData.subjects.length === 0) return alert("Please select at least one subject.");
                currentStep++;
                renderStep();
            } else if (currentStep === 2) {
                // Parse topics one last time to be safe
                contentDiv.querySelectorAll('.topic-input').forEach(input => {
                    const idx = input.dataset.idx;
                    localData.subjects[idx].topics = input.value.split(',').map(t => t.trim()).filter(t => t);
                });
                currentStep++;
                renderStep();
            } else if (currentStep === 3) {
                // Finalize Onboarding
                updateState(state => ({
                    ...state,
                    subjects: localData.subjects,
                    exams: localData.exams,
                    onboardingComplete: true
                }));
            }
        };
        
        if (btnBack) {
            btnBack.onclick = () => {
                if (currentStep > 1) {
                    currentStep--;
                    renderStep();
                }
            };
        }
    };

    // Initial Render
    renderStep();

    return container;
};

/**
 * Creates the main Dashboard
 */
export const createDashboard = (state) => {
    const container = document.createElement('div');
    container.className = 'dashboard-layout';
    
    // Calculate simple stats
    const quizzes = state.history?.quizzes || [];
    const quizzesTaken = quizzes.length;
    const totalTopics = state.subjects.reduce((sum, sub) => sum + (sub.topics ? sub.topics.length : 0), 0);
    
    // Real Avg Score
    const avgScore = quizzesTaken > 0 
        ? Math.round(quizzes.reduce((sum, q) => sum + q.score, 0) / quizzesTaken) 
        : 0;

    // AI Prediction based on weak areas
    const weakSubject = quizzesTaken > 0 
        ? [...quizzes].sort((a,b) => a.score - b.score)[0].subject 
        : (state.subjects[0]?.name || 'your subjects');

    container.innerHTML = `
        <!-- Sidebar -->
        <div class="sidebar glass-panel">
            <div style="text-align: center; margin-bottom: 2rem;">
                <div style="width: 80px; height: 80px; border-radius: 50%; background: var(--primary-gradient); margin: 0 auto 1rem; display: flex; align-items: center; justify-content: center; font-size: 2rem; color: white;">
                    ${state.user.name.charAt(0)}
                </div>
                <h3>${state.user.name}</h3>
                <p class="subtitle">AI Study Companion</p>
            </div>
            
            <button class="btn btn-secondary" style="width: 100%; justify-content: flex-start; margin-bottom: 0.5rem;" onclick="location.reload()">
                📊 Dashboard
            </button>
            <button id="btn-take-quiz" class="btn btn-primary" style="width: 100%; justify-content: flex-start; margin-bottom: 0.5rem;">
                📝 Take Quick Quiz
            </button>
            <button class="btn btn-secondary" style="width: 100%; justify-content: flex-start; margin-top: auto;" id="btn-logout">
                🚪 Logout
            </button>
        </div>
        
        <!-- Main Content -->
        <div class="main-content">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h1 class="text-gradient" style="font-size: 2.2rem;">Back to focus!</h1>
                    <p class="subtitle" style="margin-bottom: 0;">Here's your learning progress.</p>
                </div>
                <div id="ai-alert-container">
                    <!-- AI Alerts go here -->
                </div>
            </div>
            
            <!-- Stats -->
            <div class="stats-grid">
                <div class="glass-panel" style="padding: 1.5rem;">
                    <p style="color: var(--text-secondary); font-size: 0.9rem; font-weight: 500; margin-bottom: 0.5rem;">Topics Covered</p>
                    <h2 style="font-size: 2rem;">${quizzesTaken} <span style="font-size: 1rem; color: var(--text-secondary); font-weight: 400;">/ ${totalTopics || '--'}</span></h2>
                </div>
                <div class="glass-panel" style="padding: 1.5rem;">
                    <p style="color: var(--text-secondary); font-size: 0.9rem; font-weight: 500; margin-bottom: 0.5rem;">Avg Score</p>
                    <h2 style="font-size: 2rem;">${quizzesTaken > 0 ? avgScore : '--'} <span style="font-size: 1rem; color: var(--text-secondary); font-weight: 400;">%</span></h2>
                </div>
                <div class="glass-panel" style="padding: 1.5rem; background: rgba(139, 92, 246, 0.1);">
                    <p style="color: var(--primary); font-size: 0.9rem; font-weight: 600; margin-bottom: 0.5rem;">AI Prediction</p>
                    <p style="font-size: 0.95rem; line-height: 1.4;">
                        ${quizzesTaken > 0 
                            ? `Based on history, focus on <strong>${weakSubject}</strong> today.` 
                            : `Start studying to get personalized AI predictions.`}
                    </p>
                </div>
            </div>
            
            <!-- Graph -->
            <div class="glass-panel">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <h3>Daily Performance</h3>
                    <select class="input-field" style="width: auto; padding: 0.5rem; background: rgba(0,0,0,0.2);">
                        <option>Last 7 days</option>
                        <option>This Month</option>
                    </select>
                </div>
                <div class="chart-container">
                    <canvas id="performanceChart"></canvas>
                </div>
            </div>
            
            <!-- Study Planner -->
            <div class="glass-panel" style="margin-bottom: 2rem;">
                <h3>AI Study Planner</h3>
                <p class="subtitle" style="margin-bottom: 1.5rem;">Auto-generated timetable based on exam proximity</p>
                
                <div style="display: flex; flex-direction: column; gap: 1rem;">
                    ${generateStudyPlanHTML(state)}
                </div>
            </div>
        </div>
    `;

    // Logout
    container.querySelector('#btn-logout').addEventListener('click', () => {
        if(confirm("Are you sure you want to log out?")) {
            localStorage.clear();
            location.reload();
        }
    });
    
    // Take Quiz
    container.querySelector('#btn-take-quiz').addEventListener('click', () => {
        import('./app.js').then(module => {
            module.navigateTo('quiz', { subject: state.subjects[0]?.name || 'General', topic: 'Random Revision' });
        });
    });

    // Run Engagement Analysis in background
    setTimeout(() => {
        runEngagementAnalyzer();
    }, 2000);

    return container;
};

// Helper to generate the timetable HTML
function generateStudyPlanHTML(state) {
    if (state.subjects.length === 0) return '<p>No subjects found.</p>';
    
    // Dummy intelligent timetable
    const plan = state.subjects.slice(0, 3).map((sub, i) => {
        const time = `${14 + i}:00 - ${15 + i}:00`;
        return `
            <div style="display: flex; align-items: center; background: rgba(255,255,255,0.03); padding: 1rem 1.5rem; border-radius: 12px; border-left: 4px solid var(--primary);">
                <div style="font-weight: 600; width: 150px; color: var(--text-secondary);">${time}</div>
                <div style="flex: 1;">
                    <h4 style="margin: 0;">${sub.name}</h4>
                    <span style="font-size: 0.85rem; color: var(--text-secondary);">Focus: ${sub.topics[0] || 'General Review'}</span>
                </div>
                <button class="btn btn-secondary" style="padding: 0.4rem 1rem; font-size: 0.85rem;">Start Session</button>
            </div>
        `;
    });
    
    return plan.join('');
}

/**
 * Creates the Quiz Screen
 */
export const createQuizScreen = (subjectName, topic) => {
    const container = document.createElement('div');
    container.className = 'onboarding-container glass-panel'; // reusing style
    
    container.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
            <h2>Quiz: ${subjectName}</h2>
            <span style="background: rgba(255,255,255,0.1); padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem;">🧠 AI Generated</span>
        </div>
        
        <div class="glass-panel" style="background: rgba(0,0,0,0.2); margin-bottom: 2rem;">
            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">Topic: ${topic}</p>
            <h3 style="font-size: 1.5rem; line-height: 1.4; margin-bottom: 2rem;">
                Explain the core concepts of this topic and identify its key formula or principle.
            </h3>
            
            <div style="display: flex; flex-direction: column; gap: 1rem;">
                <label class="btn btn-secondary" style="justify-content: flex-start; text-align: left; padding: 1.5rem;">
                    <input type="radio" name="q1" style="margin-right: 1rem;"> A) Concept involves X, Formula: y = mx + c
                </label>
                <label class="btn btn-secondary" style="justify-content: flex-start; text-align: left; padding: 1.5rem;">
                    <input type="radio" name="q1" style="margin-right: 1rem;"> B) Concept involves Y, Formula: E = mc^2
                </label>
                <label class="btn btn-secondary" style="justify-content: flex-start; text-align: left; padding: 1.5rem;">
                    <input type="radio" name="q1" style="margin-right: 1rem;"> C) Concept involves Z, Formula: F = ma
                </label>
            </div>
        </div>
        
        <div style="display: flex; justify-content: space-between;">
            <button class="btn btn-secondary" onclick="location.reload()">Exit</button>
            <button class="btn btn-primary" id="btn-submit-quiz">Submit Answer</button>
        </div>
    `;
    
    container.querySelector('#btn-submit-quiz').addEventListener('click', () => {
        alert("Quiz submitted! Analyzing performance and updating forgetting curve...");
        
        updateState(state => {
            const history = state.history || { quizzes: [] };
            history.quizzes.push({
                date: new Date().toISOString(),
                subject: subjectName,
                score: Math.floor(Math.random() * 40) + 60 // Fake score 60-100
            });
            return { ...state, history };
        });
        
        // Go back to dashboard
        location.reload(); 
    });
    
    return container;
};
