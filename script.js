document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const navMenu = document.getElementById('nav-menu');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('#nav-menu a');
    const classGrid = document.getElementById('class-grid');
    const practiceSubjectGrid = document.getElementById('practice-subject-grid');
    const testSubjectGrid = document.getElementById('test-subject-grid');
    const practiceContainer = document.getElementById('practice-container');
    const testContainer = document.getElementById('test-container');
    const testResult = document.getElementById('test-result');
    const loginModal = document.getElementById('login-modal');
    const registerModal = document.getElementById('register-modal');
    const paymentSuccessModal = document.getElementById('payment-success-modal');
    const closeModals = document.querySelectorAll('.close-modal');
    const loginLink = document.getElementById('login-link');
    const registerLink = document.getElementById('register-link');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const paystackPaymentBtn = document.getElementById('paystack-payment-btn');
    const goToLoginBtn = document.getElementById('go-to-login-btn');
    const startPracticeBtn = document.getElementById('start-practice-btn');
    const takeTestBtn = document.getElementById('take-test-btn');
    const modeBtns = document.querySelectorAll('.mode-btn');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const retakeTestBtn = document.getElementById('retake-test-btn');
    const authContainer = document.getElementById('auth-container');
    
    // Mobile-specific elements
    const classActionSection = document.getElementById('class-action-section');
    const classActionTitle = document.getElementById('class-action-title');
    const mobilePracticeBtn = document.getElementById('mobile-practice-btn');
    const mobileTestBtn = document.getElementById('mobile-test-btn');
    const backToClassesBtn = document.getElementById('back-to-classes-btn');
    const subjectSelectionSection = document.getElementById('subject-selection-section');
    const subjectSelectionTitle = document.getElementById('subject-selection-title');
    const subjectSelectionGrid = document.getElementById('subject-selection-grid');
    const backToActionsBtn = document.getElementById('back-to-actions-btn');
    const prevQuestionBtn = document.getElementById('prev-question-btn');
    const nextQuestionBtn = document.getElementById('next-question-btn');
    const submitTestBtn = document.getElementById('submit-test-btn');
    const questionCounter = document.getElementById('question-counter');
    
    // App State
    let currentUser = null;
    let currentClass = null;
    let currentSubject = null;
    let currentMode = 'objective'; // 'objective' or 'theory'
    let isPractice = true;
    let testStartTime = null;
    let testAnswers = [];
    let questionsViewed = 0;
    let currentQuestionIndex = 0;
    let testQuestions = [];
    
    // Speech Synthesis
    const synth = window.speechSynthesis;
    
    function speak(text) {
        if (synth.speaking) {
            synth.cancel();
        }
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        synth.speak(utterance);
    }
    
    // Section-specific voice messages
    const sectionMessages = {
        'home-section': 'Welcome to Ghana e-Learn. Please choose your class.',
        'class-action-section': 'Very good. Here, you can either choose to practice Questions and answers or Take a Test,. Click on the blue button to practice Questions and answers. or, press the yellow button to Take a Test.',
        'subject-selection-section': 'Choose your subject',
        'practice-section': 'Practice mode. Select a mode to begin., Click on objective questions, or, Theory questions.',
        'test-section': 'Test mode. Select a mode to begin. Click on objective questions, or, Theory questions.',
        'leaderboard-section': 'Viewing the leaderboard of top performers.'
    };
    
    // Sample Data
    const classes = [
        'Class 1', 'Class 2', 'Class 3', 'Class 4', 
        'Class 5', 'Class 6', 'JHS 1', 'JHS 2', 'JHS 3'
    ];
    
    const subjects = [
        'Mathematics', 'Science', 'English', 
        'Creative Arts', 'Computing', 'RME', 'History'
    ];
    
    const questionsDatabase = generateSampleQuestions();
    
    const leaderboardData = [
        { name: 'Kwame Mensah', class: 'JHS 3', score: 98, time: 120, date: '2023-10-15' },
        { name: 'Ama Asante', class: 'JHS 2', score: 95, time: 150, date: '2023-10-14' },
        { name: 'Yaw Boateng', class: 'JHS 1', score: 92, time: 180, date: '2023-10-14' },
        { name: 'Esi Coleman', class: 'Class 6', score: 90, time: 200, date: '2023-10-13' },
        { name: 'Kofi Danso', class: 'JHS 3', score: 88, time: 160, date: '2023-10-13' },
        { name: 'Adwoa Bentum', class: 'JHS 2', score: 85, time: 220, date: '2023-10-12' },
        { name: 'Kwabena Osei', class: 'Class 5', score: 82, time: 240, date: '2023-10-12' },
        { name: 'Akosua Ampofo', class: 'JHS 1', score: 80, time: 190, date: '2023-10-11' },
        { name: 'Yaa Nkrumah', class: 'Class 6', score: 78, time: 210, date: '2023-10-11' },
        { name: 'Kwaku Appiah', class: 'JHS 3', score: 75, time: 230, date: '2023-10-10' }
    ];
    
    // Initialize the app
    initApp();
    
    function initApp() {
        // Check if user is logged in from localStorage
        const user = localStorage.getItem('ghanaelearn_user');
        if (user) {
            currentUser = JSON.parse(user);
            updateAuthUI();
        }
        
        // Load classes
        renderClassGrid();
        
        // Load leaderboard
        renderLeaderboard();
        
        // Set up event listeners
        setupEventListeners();
        
        // Speak welcome message on initial load
        if (document.getElementById('home-section').classList.contains('active-section')) {
            speak(sectionMessages['home-section']);
        }
    }
    
    function setupEventListeners() {
        // Mobile menu toggle
        mobileMenuBtn.addEventListener('click', function() {
            navMenu.classList.toggle('show');
        });
        
        // Navigation links
        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const target = this.id.replace('-link', '-section');
                showSection(target);
                navMenu.classList.remove('show');
            });
        });
        
        // Show home section by default
        document.getElementById('home-link').click();
        
        // Modal close buttons
        closeModals.forEach(btn => {
            btn.addEventListener('click', function() {
                this.closest('.modal').style.display = 'none';
            });
        });
        
        // Modal open buttons
        loginLink.addEventListener('click', function(e) {
            e.preventDefault();
            loginModal.style.display = 'block';
        });
        
        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            registerModal.style.display = 'block';
        });
        
        // Login form submission
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            
            // Simple validation (in a real app, this would call an API)
            if (email && password) {
                currentUser = {
                    name: 'Test User',
                    email: email,
                    class: 'JHS 1'
                };
                localStorage.setItem('ghanaelearn_user', JSON.stringify(currentUser));
                updateAuthUI();
                loginModal.style.display = 'none';
                alert('Login successful!');
            } else {
                alert('Please enter both email and password');
            }
        });
        
        // Register form payment button
        paystackPaymentBtn.addEventListener('click', function() {
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;
            const userClass = document.getElementById('reg-class').value;
            
            if (!name || !email || !password || !userClass) {
                alert('Please fill in all fields');
                return;
            }
            
            // In a real app, this would call Paystack API
            // For demo, we'll simulate a successful payment
            simulatePaystackPayment(name, email, userClass);
        });
        
        // Go to login button in success modal
        goToLoginBtn.addEventListener('click', function() {
            paymentSuccessModal.style.display = 'none';
            loginModal.style.display = 'block';
        });
        
        // Start practice button (desktop)
        startPracticeBtn.addEventListener('click', function() {
            showSection('practice-section');
        });
        
        // Take test button (desktop)
        takeTestBtn.addEventListener('click', function() {
            showSection('test-section');
        });
        
        // Mode selection buttons (objective/theory)
        modeBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                modeBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentMode = this.dataset.mode;
                
                if (currentClass && currentSubject) {
                    if (isPractice) {
                        loadPracticeQuestions(currentClass, currentSubject, currentMode);
                    } else {
                        loadTestQuestions(currentClass, currentSubject, currentMode);
                    }
                }
            });
        });
        
        // Leaderboard tab buttons
        tabBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                tabBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                renderLeaderboard(this.dataset.class);
            });
        });
        
        // Retake test button
        retakeTestBtn.addEventListener('click', function() {
            testResult.style.display = 'none';
            loadTestQuestions(currentClass, currentSubject, currentMode);
        });
        
        // Mobile practice button
        mobilePracticeBtn.addEventListener('click', function() {
            isPractice = true;
            showSubjectSelection();
        });
        
        // Mobile test button
        mobileTestBtn.addEventListener('click', function() {
            isPractice = false;
            showSubjectSelection();
        });
        
        // Back to classes button (mobile)
        backToClassesBtn.addEventListener('click', function() {
            showSection('home-section');
        });
        
        // Back to actions button (mobile)
        backToActionsBtn.addEventListener('click', function() {
            showClassActionSection();
        });
        
        // Test navigation buttons
        prevQuestionBtn.addEventListener('click', showPreviousQuestion);
        nextQuestionBtn.addEventListener('click', showNextQuestion);
        submitTestBtn.addEventListener('click', submitTest);
    }
    
    function showSection(sectionId) {
        sections.forEach(section => {
            section.classList.remove('active-section');
        });
        document.getElementById(sectionId).classList.add('active-section');
        
        // Play voice message for the section
        if (sectionMessages[sectionId]) {
            speak(sectionMessages[sectionId]);
        }
        
        // Special handling for specific sections
        if (sectionId === 'practice-section') {
            isPractice = true;
            if (currentClass) {
                renderSubjectGrid(practiceSubjectGrid, true);
            }
        } else if (sectionId === 'test-section') {
            isPractice = false;
            if (currentClass) {
                renderSubjectGrid(testSubjectGrid, false);
            }
        }
    }
    
    function showClassActionSection() {
        classActionTitle.textContent = currentClass;
        if (questionsDatabase[currentClass]?.practiceLabel) {
            mobilePracticeBtn.textContent = questionsDatabase[currentClass].practiceLabel;
            mobileTestBtn.textContent = questionsDatabase[currentClass].testLabel;
        } else {
            mobilePracticeBtn.textContent = 'Start Practicing';
            mobileTestBtn.textContent = 'Take a Test';
        }
        showSection('class-action-section');
    }
    
    function showSubjectSelection() {
        subjectSelectionTitle.textContent = `${currentClass} - ${isPractice ? 'Practice' : 'Test'}`;
        renderSubjectGrid(subjectSelectionGrid, isPractice);
        showSection('subject-selection-section');
    }
    
    function updateAuthUI() {
        if (currentUser) {
            authContainer.innerHTML = `
                <span>Welcome, ${currentUser.name}</span>
                <a href="#" id="logout-link">Logout</a>
            `;
            document.getElementById('logout-link').addEventListener('click', function(e) {
                e.preventDefault();
                currentUser = null;
                localStorage.removeItem('ghanaelearn_user');
                updateAuthUI();
                alert('Logged out successfully');
                location.reload();
            });
        } else {
            authContainer.innerHTML = `
                <a href="#" id="login-link">Login</a> / 
                <a href="#" id="register-link">Register</a>
            `;
            // Reattach event listeners
            document.getElementById('login-link').addEventListener('click', function(e) {
                e.preventDefault();
                loginModal.style.display = 'block';
            });
            document.getElementById('register-link').addEventListener('click', function(e) {
                e.preventDefault();
                registerModal.style.display = 'block';
            });
        }
    }
    
    function renderClassGrid() {
        classGrid.innerHTML = '';
        
        classes.forEach(cls => {
            const classCard = document.createElement('div');
            classCard.className = 'class-card';
            classCard.innerHTML = `
                <i class="fas fa-graduation-cap"></i>
                <h3>${cls}</h3>
            `;
            
            classCard.addEventListener('click', function() {
                currentClass = cls;
                if (window.innerWidth > 768) {
                    // Desktop - go directly to practice/test section
                    if (isPractice) {
                        showSection('practice-section');
                    } else {
                        showSection('test-section');
                    }
                } else {
                    // Mobile - show class action section
                    showClassActionSection();
                }
            });
            
            classGrid.appendChild(classCard);
        });
    }
    
    function renderSubjectGrid(gridElement, isPracticeSection) {
        gridElement.innerHTML = '';
        
        subjects.forEach(subject => {
            const subjectCard = document.createElement('div');
            subjectCard.className = 'subject-card';
            
            // Choose icon based on subject
            let iconClass;
            switch(subject) {
                case 'Mathematics':
                    iconClass = 'fas fa-square-root-alt';
                    break;
                case 'Science':
                    iconClass = 'fas fa-flask';
                    break;
                case 'English':
                    iconClass = 'fas fa-book';
                    break;
                case 'Creative Arts':
                    iconClass = 'fas fa-paint-brush';
                    break;
                case 'Computing':
                    iconClass = 'fas fa-laptop-code';
                    break;
                case 'RME':
                    iconClass = 'fas fa-hands-praying';
                    break;
                case 'History':
                    iconClass = 'fas fa-landmark';
                    break;
                default:
                    iconClass = 'fas fa-book-open';
            }
            
            subjectCard.innerHTML = `
                <i class="${iconClass}"></i>
                <h3>${subject}</h3>
            `;
            
            subjectCard.addEventListener('click', function() {
                currentSubject = subject;
                if (isPracticeSection) {
                    loadPracticeQuestions(currentClass, currentSubject, currentMode);
                } else {
                    loadTestQuestions(currentClass, currentSubject, currentMode);
                }
                
                if (window.innerWidth <= 768) {
                    // On mobile, show the appropriate section after selecting subject
                    if (isPracticeSection) {
                        showSection('practice-section');
                    } else {
                        showSection('test-section');
                    }
                }
            });
            
            gridElement.appendChild(subjectCard);
        });
    }
    
    function loadPracticeQuestions(className, subject, mode) {
        practiceContainer.innerHTML = '<h3>Loading questions...</h3>';
        
        // Simulate API call delay
        setTimeout(() => {
            const questions = getQuestionsForPractice(className, subject, mode);
            
            if (questions.length === 0) {
                practiceContainer.innerHTML = `
                    <div class="text-center">
                        <i class="fas fa-book-open" style="font-size: 3rem; color: var(--primary-color); margin-bottom: 20px;"></i>
                        <h3>No questions available yet for ${className} ${subject}</h3>
                        <p>Please check back later or try another subject.</p>
                    </div>
                `;
                return;
            }
            
            practiceContainer.innerHTML = '';
            
            questions.forEach((question, index) => {
                if (!currentUser && questionsViewed >= 3) {
                    // Show registration prompt after 3 questions for unregistered users
                    practiceContainer.innerHTML += `
                        <div class="question-card text-center">
                            <h3>You've viewed 3 free questions</h3>
                            <p>Register now to access all questions and features</p>
                            <button class="cta-button" onclick="document.getElementById('register-link').click()">Register Now</button>
                        </div>
                    `;
                    return;
                }
                
                questionsViewed++;
                
                const questionCard = document.createElement('div');
                questionCard.className = 'question-card';
                
                if (mode === 'objective') {
                    questionCard.innerHTML = `
                        <div class="question-text">${index + 1}. ${question.question}</div>
                        <div class="options-container" id="options-${index}"></div>
                        <div class="explanation" id="explanation-${index}">
                            <h4>Explanation:</h4>
                            <p>${question.explanation}</p>
                        </div>
                    `;
                    
                    const optionsContainer = questionCard.querySelector(`#options-${index}`);
                    
                    question.options.forEach((option, optIndex) => {
                        const optionItem = document.createElement('div');
                        optionItem.className = 'option-item';
                        optionItem.innerHTML = `
                            <input type="radio" name="question-${index}" id="option-${index}-${optIndex}" value="${optIndex}">
                            <label for="option-${index}-${optIndex}">${option}</label>
                            <span class="feedback-icon"></span>
                        `;
                        
                        optionItem.addEventListener('click', function() {
                            const radio = this.querySelector('input');
                            radio.checked = true;
                            
                            // Check if answer is correct
                            const isCorrect = optIndex === question.correctAnswer;
                            
                            // Show feedback
                            const feedbackIcon = this.querySelector('.feedback-icon');
                            feedbackIcon.innerHTML = isCorrect ? 
                                '<i class="fas fa-check"></i>' : 
                                '<i class="fas fa-times"></i>';
                            
                            // Style the option
                            this.classList.add(isCorrect ? 'correct' : 'incorrect');
                            
                            // Show explanation
                            questionCard.querySelector(`#explanation-${index}`).classList.add('show');
                            
                            // Play voice feedback
                            if (isCorrect) {
                                speak("That's correct. Excellent Job!");
                            } else {
                                const correctOption = String.fromCharCode(65 + question.correctAnswer);
                                speak(`That's a wrong choice. The correct answer is option ${correctOption}.`);
                            }
                        });
                        
                        optionsContainer.appendChild(optionItem);
                    });
                } else { // Theory mode
                    questionCard.innerHTML = `
                        <div class="theory-question">
                            <div class="question-text">${index + 1}. ${question.question}</div>
                            <textarea class="theory-answer" placeholder="Type your answer here..."></textarea>
                            <button class="check-answer-btn">Check Answer</button>
                            <div class="explanation" id="explanation-${index}">
                                <h4>Model Answer:</h4>
                                <p>${question.answer}</p>
                                <h4>Explanation:</h4>
                                <p>${question.explanation}</p>
                            </div>
                        </div>
                    `;
                    
                    const checkBtn = questionCard.querySelector('.check-answer-btn');
                    checkBtn.addEventListener('click', function() {
                        questionCard.querySelector(`#explanation-${index}`).classList.add('show');
                        speak("Here's the model answer and explanation.");
                    });
                }
                
                practiceContainer.appendChild(questionCard);
            });
        }, 500);
    }
    
    function loadTestQuestions(className, subject, mode) {
        testContainer.innerHTML = '<h3>Loading test...</h3>';
        testResult.style.display = 'none';
        testAnswers = [];
        testStartTime = new Date();
        currentQuestionIndex = 0;
        
        // Simulate API call delay
        setTimeout(() => {
            testQuestions = getQuestionsForTest(className, subject, mode);
            
            if (testQuestions.length === 0) {
                testContainer.innerHTML = `
                    <div class="text-center">
                        <i class="fas fa-book-open" style="font-size: 3rem; color: var(--primary-color); margin-bottom: 20px;"></i>
                        <h3>No test available yet for ${className} ${subject}</h3>
                        <p>Please check back later or try another subject.</p>
                    </div>
                `;
                return;
            }
            
            // Initialize test answers array
            testAnswers = testQuestions.map(question => ({
                question: question.question,
                correctAnswer: mode === 'objective' ? question.options[question.correctAnswer] : question.answer,
                userAnswer: null,
                isCorrect: false
            }));
            
            // Show first question
            showQuestion(0);
        }, 500);
    }
    
    function showQuestion(index) {
        testContainer.innerHTML = '';
        currentQuestionIndex = index;
        
        // Update question counter
        questionCounter.textContent = `Question ${index + 1} of ${testQuestions.length}`;
        
        // Enable/disable navigation buttons
        prevQuestionBtn.disabled = index === 0;
        nextQuestionBtn.classList.toggle('hidden', index === testQuestions.length - 1);
        submitTestBtn.classList.toggle('hidden', index !== testQuestions.length - 1);
        
        const question = testQuestions[index];
        const questionCard = document.createElement('div');
        questionCard.className = 'question-card';
        
        if (currentMode === 'objective') {
            questionCard.innerHTML = `
                <div class="question-text">${index + 1}. ${question.question}</div>
                <div class="options-container" id="test-options-${index}"></div>
            `;
            
            const optionsContainer = questionCard.querySelector(`#test-options-${index}`);
            
            question.options.forEach((option, optIndex) => {
                const optionItem = document.createElement('div');
                optionItem.className = 'option-item';
                
                // Check if this option was previously selected
                const isChecked = testAnswers[index].userAnswer === option;
                
                optionItem.innerHTML = `
                    <input type="radio" name="test-question-${index}" id="test-option-${index}-${optIndex}" 
                        value="${optIndex}" ${isChecked ? 'checked' : ''}>
                    <label for="test-option-${index}-${optIndex}">${option}</label>
                `;
                
                optionItem.addEventListener('click', function() {
                    const radio = this.querySelector('input');
                    radio.checked = true;
                    
                    // Store user's answer
                    testAnswers[index].userAnswer = option;
                    testAnswers[index].isCorrect = optIndex === question.correctAnswer;
                });
                
                optionsContainer.appendChild(optionItem);
            });
        } else { // Theory mode
            questionCard.innerHTML = `
                <div class="theory-question">
                    <div class="question-text">${index + 1}. ${question.question}</div>
                    <textarea class="theory-answer" placeholder="Type your answer here...">${testAnswers[index].userAnswer || ''}</textarea>
                </div>
            `;
            
            const textarea = questionCard.querySelector('.theory-answer');
            textarea.addEventListener('input', function() {
                // Store user's answer (auto-save as they type)
                testAnswers[index].userAnswer = this.value;
                // In a real app, we'd need a way to check theory answers
                testAnswers[index].isCorrect = false; // Default to false for theory
            });
        }
        
        testContainer.appendChild(questionCard);
    }
    
    function showPreviousQuestion() {
        if (currentQuestionIndex > 0) {
            showQuestion(currentQuestionIndex - 1);
        }
    }
    
    function showNextQuestion() {
        if (currentQuestionIndex < testQuestions.length - 1) {
            showQuestion(currentQuestionIndex + 1);
        }
    }
    
    function submitTest() {
        const endTime = new Date();
        const timeSpent = Math.floor((endTime - testStartTime) / 1000); // in seconds
        
        // Calculate score
        const correctCount = testAnswers.filter(answer => answer.isCorrect).length;
        const totalQuestions = testAnswers.length;
        const score = Math.round((correctCount / totalQuestions) * 100);
        
        // Display results
        document.getElementById('score-percentage').textContent = score;
        document.getElementById('correct-answers').textContent = correctCount;
        document.getElementById('wrong-answers').textContent = totalQuestions - correctCount;
        document.getElementById('time-spent').textContent = timeSpent;
        
        // Show answer details
        const answerDetails = document.getElementById('answer-details');
        answerDetails.innerHTML = '';
        
        testAnswers.forEach((answer, index) => {
            const detailItem = document.createElement('div');
            detailItem.className = `answer-detail-item ${answer.isCorrect ? 'correct' : 'incorrect'}`;
            detailItem.innerHTML = `
                <h4>Question ${index + 1}: ${answer.question}</h4>
                <p><strong>Your answer:</strong> ${answer.userAnswer || 'Not answered'}</p>
                <p><strong>Correct answer:</strong> ${answer.correctAnswer}</p>
            `;
            answerDetails.appendChild(detailItem);
        });
        
        // Hide test form, show results
        document.getElementById('test-navigation').style.display = 'none';
        testResult.style.display = 'block';
        
        // Announce test results
        const resultMessage = `Test completed. Your score is ${score} percent. You got ${correctCount} correct answers out of ${totalQuestions}.`;
        speak(resultMessage);
        
        // Check if user is in top 10 for their class and subject
        if (currentUser) {
            const isTopPerformer = checkIfTopPerformer(score, currentUser.class, currentSubject);
            if (isTopPerformer) {
                setTimeout(() => {
                    speak("Good Job! You are among the top 10 performers. You now qualify for a reward.");
                }, 3000); // Delay the announcement slightly
            }
        }
        
        // Add to leaderboard if user is logged in
        if (currentUser) {
            const newEntry = {
                name: currentUser.name,
                class: currentUser.class,
                score: score,
                time: timeSpent,
                date: new Date().toISOString().split('T')[0]
            };
            
            leaderboardData.unshift(newEntry);
            leaderboardData.sort((a, b) => b.score - a.score || a.time - b.time);
            if (leaderboardData.length > 10) leaderboardData.pop();
            
            renderLeaderboard();
        }
    }
    
    function checkIfTopPerformer(score, userClass, subject) {
        // In a real app, we'd check against actual top scores for this class and subject
        // For demo purposes, we'll consider scores above 80 as top performers
        return score >= 80;
    }
    
    function renderLeaderboard(filter = 'all') {
        const tbody = document.querySelector('#leaderboard-table tbody');
        tbody.innerHTML = '';
        
        let filteredData = [...leaderboardData];
        
        if (filter === 'jhs') {
            filteredData = filteredData.filter(entry => 
                entry.class.includes('JHS'));
        } else if (filter === 'primary') {
            filteredData = filteredData.filter(entry => 
                !entry.class.includes('JHS'));
        }
        
        filteredData.slice(0, 10).forEach((entry, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${entry.name}</td>
                <td>${entry.class}</td>
                <td>${entry.score}%</td>
                <td>${entry.time}s</td>
                <td>${entry.date}</td>
            `;
            tbody.appendChild(row);
        });
    }
    
    function simulatePaystackPayment(name, email, userClass) {
        // In a real app, this would initialize Paystack payment
        // For demo, we'll simulate a successful payment
        registerModal.style.display = 'none';
        
        // Create user account
        currentUser = {
            name: name,
            email: email,
            class: userClass
        };
        localStorage.setItem('ghanaelearn_user', JSON.stringify(currentUser));
        updateAuthUI();
        
        // Show success modal
        paymentSuccessModal.style.display = 'block';
    }
    
    // Helper functions to get questions
    function getQuestionsForPractice(className, subject, mode) {
        const classQuestions = questionsDatabase[className] || {};
        const subjectQuestions = classQuestions[subject] || {};
        return subjectQuestions[mode] || [];
    }
    
    function getQuestionsForTest(className, subject, mode) {
        // For tests, we might want different or more questions
        // For demo, we'll just return the first 5 practice questions
        const questions = getQuestionsForPractice(className, subject, mode);
        return questions.slice(0, 5);
    }
    
    // Sample questions generator
    function generateSampleQuestions() {
        const database = {};
        
        classes.forEach(className => {
            database[className] = {};
            
            subjects.forEach(subject => {
                database[className][subject] = {
                    objective: [],
                    theory: []
                };
                
                // Generate 4 sample objective questions
                for (let i = 1; i <= 4; i++) {
                    database[className][subject].objective.push({
                        question: `Sample objective question ${i} for ${className} ${subject}`,
                        options: [
                            `Option A for Q${i}`,
                            `Option B for Q${i}`,
                            `Option C for Q${i}`,
                            `Option D for Q${i}`
                        ],
                        correctAnswer: Math.floor(Math.random() * 4), // Random correct answer
                        explanation: `This is the explanation for question ${i}. The correct answer is correct because...`
                    });
                }
                
                // Generate 4 sample theory questions
                for (let i = 1; i <= 4; i++) {
                    database[className][subject].theory.push({
                        question: `Sample theory question ${i} for ${className} ${subject}`,
                        answer: `This is the model answer for theory question ${i}.`,
                        explanation: `This is the explanation for theory question ${i}.`
                    });
                }
            });
        });
        
        // Add some MathJax examples to Mathematics questions
        database['JHS 1'].Mathematics.objective[0].question = 
            `What is the value of \\(x\\) in the equation \\(2x + 5 = 15\\)?`;
        database['JHS 1'].Mathematics.objective[0].options = [
            `\\(2\\)`,
            `\\(5\\)`,
            `\\(10\\)`,
            `\\(15\\)`
        ];
        database['JHS 1'].Mathematics.objective[0].correctAnswer = 1; // 5 is correct
        database['JHS 1'].Mathematics.objective[0].explanation = 
            `To solve \\(2x + 5 = 15\\), subtract 5 from both sides: \\(2x = 10\\). Then divide both sides by 2: \\(x = 5\\).`;
        
        database['JHS 2'].Science.objective[0].question = 
            `Which of the following is a chemical change?`;
        database['JHS 2'].Science.objective[0].options = [
            `Melting ice`,
            `Dissolving salt in water`,
            `Burning wood`,
            `Breaking glass`
        ];
        database['JHS 2'].Science.objective[0].correctAnswer = 2; // Burning wood is correct
        database['JHS 2'].Science.objective[0].explanation = 
            `Burning wood is a chemical change because it produces new substances (ash, smoke) that cannot be changed back to wood.`;
        
        // Special labels for JHS classes
        classes.filter(c => c.includes('JHS')).forEach(jhsClass => {
            database[jhsClass]['practiceLabel'] = 'Practice BECE Questions';
            database[jhsClass]['testLabel'] = 'Take a BECE Test';
        });
        
        return database;
    }
});