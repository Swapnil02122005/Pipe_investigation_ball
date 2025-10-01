// Global variables
let currentUser = null;
let investigationData = {
    balls: [
        { id: '001', position: 150, status: 'active', speed: 2.5, temperature: 18, pressure: 2.3 },
        { id: '002', position: 320, status: 'warning', speed: 1.8, temperature: 19, pressure: 2.1 }
    ],
    leaks: [
        { position: 150, severity: 'high', flowRate: 2.3, detected: '2 hours ago' },
        { position: 320, severity: 'medium', flowRate: 0.8, detected: '1 hour ago' }
    ],
    blockages: [
        { position: 320, severity: 'high', type: 'Debris', size: '15cm diameter' }
    ]
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    initializeApp();
    setupEventListeners();
    loadUserData();
});

// Check if user is authenticated
function checkAuthentication() {
    const currentPage = window.location.pathname.split('/').pop();
    const isLandingPage = currentPage === 'landing.html' || currentPage === '';
    const isLoginPage = currentPage === 'login.html';
    const user = localStorage.getItem('currentUser');
    
    // If user is not authenticated and not on landing or login page, redirect to landing
    if (!user && !isLandingPage && !isLoginPage) {
        window.location.href = 'landing.html';
        return;
    }
    
    // If user is authenticated and on landing page, redirect to home
    if (user && isLandingPage) {
        window.location.href = 'index.html';
        return;
    }
}

// Initialize application based on current page
function initializeApp() {
    const currentPage = window.location.pathname.split('/').pop();
    
    switch(currentPage) {
        case 'index.html':
        case '':
            initializeHomePage();
            break;
        case 'analysis.html':
            initializeAnalysisPage();
            break;
        case 'profile.html':
            initializeProfilePage();
            break;
        case 'login.html':
            initializeAuthPage();
            break;
        case 'landing.html':
            initializeLandingPage();
            break;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    // Forms
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', handleFormSubmit);
    });

    // Ball selection
    const ballSelect = document.getElementById('ballSelect');
    if (ballSelect) {
        ballSelect.addEventListener('change', handleBallSelection);
    }

    // History filter
    const historyFilter = document.getElementById('historyFilter');
    if (historyFilter) {
        historyFilter.addEventListener('change', filterHistory);
    }
}

// Initialize home page
function initializeHomePage() {
    updateDashboard();
    startRealTimeUpdates();
    updatePipeMapWithBetterLayout();
}

// Initialize analysis page
function initializeAnalysisPage() {
    initializeCharts();
    updateAnalysisData();
    setupDistanceCalculator();
    enhanceDistanceCalculator();
    updatePipeMapWithBetterLayout();
}

// Initialize profile page
function initializeProfilePage() {
    loadUserProfile();
    setupProfileTabs();
    addProfileInteractions();
    startProfileUpdates();
    startUserDataSync();
}

// Initialize pipe mapping page
function initializePipeMappingPage() {
    setupPipeMap();
    setupMapControls();
    startRealTimeUpdates();
    loadPipeData();
}

// Add user data synchronization
function startUserDataSync() {
    // Check for user data changes every 5 seconds
    setInterval(() => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser && currentUser !== currentUser) {
            loadUserProfile();
        }
    }, 5000);
    
    // Listen for storage changes (when user data is updated in another tab)
    window.addEventListener('storage', (e) => {
        if (e.key === 'currentUser') {
            loadUserProfile();
        }
    });
}

// Initialize authentication page
function initializeAuthPage() {
    setupAuthForms();
}

// Navigation handling
function handleNavigation(event) {
    event.preventDefault();
    const href = event.target.getAttribute('href');
    if (href && href !== '#') {
        window.location.href = href;
    }
}

// Form submission handling
function handleFormSubmit(event) {
    event.preventDefault();
    const formId = event.target.id;
    
    switch(formId) {
        case 'loginForm':
            handleLogin(event);
            break;
        case 'registerForm':
            handleRegister(event);
            break;
        case 'personalForm':
            handleProfileUpdate(event);
            break;
        case 'passwordForm':
            handlePasswordChange(event);
            break;
    }
}

// Authentication functions
function handleLogin(event) {
    const formData = new FormData(event.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    // Simulate authentication
    if (email && password) {
        currentUser = {
            id: 1,
            name: 'John Doe',
            email: email,
            role: 'Senior Engineer'
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showNotification('Login successful!', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } else {
        showNotification('Please fill in all fields', 'error');
    }
}

function handleRegister(event) {
    const formData = new FormData(event.target);
    const firstName = formData.get('firstName');
    const lastName = formData.get('lastName');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    const role = formData.get('role');
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    if (firstName && lastName && email && password && role) {
        currentUser = {
            id: Date.now(),
            name: `${firstName} ${lastName}`,
            email: email,
            role: role
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showNotification('Registration successful!', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } else {
        showNotification('Please fill in all fields', 'error');
    }
}

// Auth page functions
function showRegister() {
    document.getElementById('registerCard').style.display = 'block';
    document.querySelector('.auth-card:first-of-type').style.display = 'none';
}

function showLogin() {
    document.getElementById('registerCard').style.display = 'none';
    document.querySelector('.auth-card:first-of-type').style.display = 'block';
}

function togglePassword(inputId = 'password') {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Dashboard functions
function updateDashboard() {
    updateBallStatus();
    updateIssuesList();
    updatePipeVisualization();
}

function updateBallStatus() {
    const ballStatusContainer = document.querySelector('.ball-status');
    if (!ballStatusContainer) return;
    
    ballStatusContainer.innerHTML = '';
    
    investigationData.balls.forEach(ball => {
        const ballItem = document.createElement('div');
        ballItem.className = 'ball-item';
        ballItem.innerHTML = `
            <span class="ball-id">Ball #${ball.id}</span>
            <span class="ball-location">Position: ${ball.position}m</span>
            <span class="ball-status-indicator ${ball.status}">${ball.status.charAt(0).toUpperCase() + ball.status.slice(1)}</span>
        `;
        ballStatusContainer.appendChild(ballItem);
    });
}

function updateIssuesList() {
    const issuesContainer = document.querySelector('.issues-list');
    if (!issuesContainer) return;
    
    issuesContainer.innerHTML = '';
    
    // Add leaks
    investigationData.leaks.forEach(leak => {
        const issueItem = document.createElement('div');
        issueItem.className = 'issue-item';
        issueItem.innerHTML = `
            <i class="fas fa-tint"></i>
            <span>Leak detected at ${leak.position}m</span>
            <span class="severity ${leak.severity}">${leak.severity.charAt(0).toUpperCase() + leak.severity.slice(1)}</span>
        `;
        issuesContainer.appendChild(issueItem);
    });
    
    // Add blockages
    investigationData.blockages.forEach(blockage => {
        const issueItem = document.createElement('div');
        issueItem.className = 'issue-item';
        issueItem.innerHTML = `
            <i class="fas fa-ban"></i>
            <span>Blockage at ${blockage.position}m</span>
            <span class="severity ${blockage.severity}">${blockage.severity.charAt(0).toUpperCase() + blockage.severity.slice(1)}</span>
        `;
        issuesContainer.appendChild(issueItem);
    });
}

function updatePipeVisualization() {
    const pipeLine = document.querySelector('.pipe-line');
    if (!pipeLine) return;
    
    // Clear existing markers
    const existingMarkers = pipeLine.querySelectorAll('.ball-marker, .leak-marker, .blockage-marker');
    existingMarkers.forEach(marker => marker.remove());
    
    // Add ball markers
    investigationData.balls.forEach(ball => {
        const position = (ball.position / 500) * 100; // Assuming 500m total pipe length
        const marker = document.createElement('div');
        marker.className = 'ball-marker';
        marker.style.left = `${position}%`;
        marker.innerHTML = `<i class="fas fa-robot"></i><span>Ball #${ball.id}</span>`;
        pipeLine.appendChild(marker);
    });
    
    // Add leak markers
    investigationData.leaks.forEach(leak => {
        const position = (leak.position / 500) * 100;
        const marker = document.createElement('div');
        marker.className = 'leak-marker';
        marker.style.left = `${position}%`;
        marker.innerHTML = `<i class="fas fa-tint"></i><span>Leak</span>`;
        pipeLine.appendChild(marker);
    });
    
    // Add blockage markers
    investigationData.blockages.forEach(blockage => {
        const position = (blockage.position / 500) * 100;
        const marker = document.createElement('div');
        marker.className = 'blockage-marker';
        marker.style.left = `${position}%`;
        marker.innerHTML = `<i class="fas fa-ban"></i><span>Blockage</span>`;
        pipeLine.appendChild(marker);
    });
}

// Real-time updates
function startRealTimeUpdates() {
    setInterval(() => {
        updateInvestigationData();
        updateDashboard();
    }, 5000); // Update every 5 seconds
}

function updateInvestigationData() {
    // Simulate real-time data updates
    investigationData.balls.forEach(ball => {
        if (ball.status === 'active') {
            ball.position += Math.random() * 2; // Random movement
            ball.temperature += (Math.random() - 0.5) * 0.5; // Temperature fluctuation
            ball.pressure += (Math.random() - 0.5) * 0.1; // Pressure fluctuation
        }
    });
}

// Analysis page functions
function initializeCharts() {
    const ctx = document.getElementById('dataChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['0m', '50m', '100m', '150m', '200m', '250m', '300m', '350m', '400m', '450m', '500m'],
            datasets: [{
                label: 'Temperature (°C)',
                data: [18, 18.2, 18.1, 18.5, 18.3, 18.4, 18.6, 18.8, 18.7, 18.9, 19.0],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4
            }, {
                label: 'Pressure (bar)',
                data: [2.5, 2.4, 2.3, 2.2, 2.1, 2.0, 1.9, 1.8, 1.7, 1.6, 1.5],
                borderColor: '#28a745',
                backgroundColor: 'rgba(40, 167, 69, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: false
                }
            },
            plugins: {
                legend: {
                    position: 'top',
                }
            }
        }
    });
}

function updateAnalysisData() {
    updateRealTimeStatus();
    updateLeakDetection();
    updateBlockageDetection();
}

function updateRealTimeStatus() {
    const currentPosition = document.getElementById('currentPosition');
    if (currentPosition && investigationData.balls.length > 0) {
        currentPosition.textContent = `${Math.round(investigationData.balls[0].position)}m`;
    }
}

function updateLeakDetection() {
    const leakList = document.querySelector('.leak-list');
    if (!leakList) return;
    
    leakList.innerHTML = '';
    
    investigationData.leaks.forEach(leak => {
        const leakItem = document.createElement('div');
        leakItem.className = 'leak-item';
        leakItem.innerHTML = `
            <div class="leak-info">
                <span class="leak-location">Position: ${leak.position}m</span>
                <span class="leak-severity ${leak.severity}">${leak.severity.charAt(0).toUpperCase() + leak.severity.slice(1)} Severity</span>
            </div>
            <div class="leak-details">
                <span>Flow Rate: ${leak.flowRate} L/min</span>
                <span>Detected: ${leak.detected}</span>
            </div>
            <button class="action-btn-small" onclick="viewLeakDetails(${leak.position})">
                <i class="fas fa-eye"></i>
                View Details
            </button>
        `;
        leakList.appendChild(leakItem);
    });
}

function updateBlockageDetection() {
    const blockageList = document.querySelector('.blockage-list');
    if (!blockageList) return;
    
    blockageList.innerHTML = '';
    
    investigationData.blockages.forEach(blockage => {
        const blockageItem = document.createElement('div');
        blockageItem.className = 'blockage-item';
        blockageItem.innerHTML = `
            <div class="blockage-info">
                <span class="blockage-location">Position: ${blockage.position}m</span>
                <span class="blockage-severity ${blockage.severity}">${blockage.severity.charAt(0).toUpperCase() + blockage.severity.slice(1)} Blockage</span>
            </div>
            <div class="blockage-details">
                <span>Blockage Type: ${blockage.type}</span>
                <span>Estimated Size: ${blockage.size}</span>
            </div>
            <button class="action-btn-small" onclick="viewBlockageDetails(${blockage.position})">
                <i class="fas fa-eye"></i>
                View Details
            </button>
        `;
        blockageList.appendChild(blockageItem);
    });
}

// Distance calculation
function setupDistanceCalculator() {
    const startPoint = document.getElementById('startPoint');
    const currentPoint = document.getElementById('currentPoint');
    
    if (startPoint && currentPoint) {
        startPoint.addEventListener('input', calculateDistance);
        currentPoint.addEventListener('input', calculateDistance);
    }
}

function calculateDistance() {
    const startPoint = parseFloat(document.getElementById('startPoint').value) || 0;
    const currentPoint = parseFloat(document.getElementById('currentPoint').value) || 0;
    const distance = Math.abs(currentPoint - startPoint);
    
    const resultElement = document.getElementById('distanceResult');
    if (resultElement) {
        resultElement.textContent = `${distance}m`;
    }
}

// Ball selection handling
function handleBallSelection(event) {
    const selectedBall = event.target.value;
    updateAnalysisForBall(selectedBall);
}

function updateAnalysisForBall(ballId) {
    if (ballId === 'all') {
        updateAnalysisData();
        return;
    }
    
    const ball = investigationData.balls.find(b => b.id === ballId);
    if (ball) {
        updateRealTimeStatusForBall(ball);
    }
}

function updateRealTimeStatusForBall(ball) {
    const currentPosition = document.getElementById('currentPosition');
    if (currentPosition) {
        currentPosition.textContent = `${Math.round(ball.position)}m`;
    }
}

// Detail viewing functions
function viewLeakDetails(position) {
    const leak = investigationData.leaks.find(l => l.position === position);
    if (leak) {
        showNotification(`Leak Details: Position ${position}m, Flow Rate: ${leak.flowRate} L/min, Severity: ${leak.severity}`, 'info');
    }
}

function viewBlockageDetails(position) {
    const blockage = investigationData.blockages.find(b => b.position === position);
    if (blockage) {
        showNotification(`Blockage Details: Position ${position}m, Type: ${blockage.type}, Size: ${blockage.size}`, 'info');
    }
}

// Profile page functions
function loadUserProfile() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        document.getElementById('userName').textContent = user.name;
        document.getElementById('userRole').textContent = user.role;
        document.getElementById('userEmail').textContent = user.email;
        
        // Update profile form fields
        const firstName = user.name.split(' ')[0] || '';
        const lastName = user.name.split(' ').slice(1).join(' ') || '';
        
        const firstNameField = document.getElementById('firstName');
        const lastNameField = document.getElementById('lastName');
        const emailField = document.getElementById('email');
        const roleField = document.getElementById('role');
        
        if (firstNameField) firstNameField.value = firstName;
        if (lastNameField) lastNameField.value = lastName;
        if (emailField) emailField.value = user.email;
        if (roleField) roleField.value = user.role;
        
        // Update profile stats based on user role
        updateUserStats(user);
    }
}

function updateUserStats(user) {
    // Generate user-specific stats based on role
    let investigations = 15;
    let issuesFound = 8;
    let successRate = 95;
    
    // Adjust stats based on user role
    switch(user.role) {
        case 'engineer':
            investigations = 25;
            issuesFound = 15;
            successRate = 98;
            break;
        case 'technician':
            investigations = 12;
            issuesFound = 6;
            successRate = 92;
            break;
        case 'manager':
            investigations = 5;
            issuesFound = 2;
            successRate = 100;
            break;
        case 'admin':
            investigations = 50;
            issuesFound = 30;
            successRate = 96;
            break;
    }
    
    // Update stat numbers
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers[0]) statNumbers[0].textContent = investigations;
    if (statNumbers[1]) statNumbers[1].textContent = issuesFound;
    if (statNumbers[2]) statNumbers[2].textContent = successRate + '%';
    
    // Update trend indicators
    const trends = document.querySelectorAll('.stat-trend span');
    if (trends[0]) trends[0].textContent = `+${Math.floor(Math.random() * 20) + 5}%`;
    if (trends[1]) trends[1].textContent = `-${Math.floor(Math.random() * 10) + 2}%`;
    if (trends[2]) trends[2].textContent = `+${Math.floor(Math.random() * 5) + 1}%`;
}

function setupProfileTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('onclick').match(/'([^']+)'/)[1];
            showTab(targetTab);
        });
    });
}

function showTab(tabName) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Remove active class from all tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(button => button.classList.remove('active'));
    
    // Show selected tab content
    const targetContent = document.getElementById(tabName + 'Tab');
    if (targetContent) {
        targetContent.classList.add('active');
    }
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

function handleProfileUpdate(event) {
    const formData = new FormData(event.target);
    const user = JSON.parse(localStorage.getItem('currentUser'));
    
    if (user) {
        user.name = `${formData.get('firstName')} ${formData.get('lastName')}`;
        user.email = formData.get('email');
        user.role = formData.get('role');
        
        localStorage.setItem('currentUser', JSON.stringify(user));
        showNotification('Profile updated successfully!', 'success');
        loadUserProfile();
    }
}

function handlePasswordChange(event) {
    const formData = new FormData(event.target);
    const currentPassword = formData.get('currentPassword');
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmNewPassword');
    
    if (newPassword !== confirmPassword) {
        showNotification('New passwords do not match', 'error');
        return;
    }
    
    if (currentPassword && newPassword) {
        showNotification('Password changed successfully!', 'success');
        closePasswordModal();
        event.target.reset();
    }
}

function showPasswordModal() {
    document.getElementById('passwordModal').style.display = 'block';
}

function closePasswordModal() {
    document.getElementById('passwordModal').style.display = 'none';
}

function changeAvatar() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('profileImage').src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

function exportUserData() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        const dataStr = JSON.stringify(user, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'user-data.json';
        link.click();
        URL.revokeObjectURL(url);
    }
}

// History functions
function filterHistory() {
    const filter = document.getElementById('historyFilter').value;
    const historyItems = document.querySelectorAll('.history-item');
    
    historyItems.forEach(item => {
        const status = item.querySelector('.history-status').textContent.toLowerCase();
        if (filter === 'all' || status.includes(filter)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

function viewInvestigation(id) {
    showNotification(`Viewing investigation ${id}`, 'info');
}

function downloadReport(id) {
    showNotification(`Downloading report for ${id}`, 'info');
}

// Export functions
function exportData(format) {
    let data, filename, mimeType;
    
    switch(format) {
        case 'pdf':
            showNotification('PDF export feature coming soon!', 'info');
            return;
        case 'excel':
            showNotification('Excel export feature coming soon!', 'info');
            return;
        case 'csv':
            data = generateCSVData();
            filename = 'investigation-data.csv';
            mimeType = 'text/csv';
            break;
    }
    
    if (data) {
        const blob = new Blob([data], {type: mimeType});
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
    }
}

function generateCSVData() {
    let csv = 'Position,Temperature,Pressure,Leak Detected,Blockage Detected\n';
    
    for (let i = 0; i <= 500; i += 50) {
        const hasLeak = investigationData.leaks.some(leak => Math.abs(leak.position - i) < 25);
        const hasBlockage = investigationData.blockages.some(blockage => Math.abs(blockage.position - i) < 25);
        const temp = 18 + (Math.random() - 0.5) * 2;
        const pressure = 2.5 - (i / 500) * 1;
        
        csv += `${i},${temp.toFixed(1)},${pressure.toFixed(1)},${hasLeak ? 'Yes' : 'No'},${hasBlockage ? 'Yes' : 'No'}\n`;
    }
    
    return csv;
}

// Utility functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add notification styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                padding: 1rem 1.5rem;
                border-radius: 10px;
                box-shadow: 0 5px 20px rgba(0,0,0,0.2);
                display: flex;
                align-items: center;
                gap: 0.5rem;
                z-index: 3000;
                animation: slideIn 0.3s ease;
            }
            .notification-success { border-left: 4px solid #28a745; }
            .notification-error { border-left: 4px solid #dc3545; }
            .notification-info { border-left: 4px solid #17a2b8; }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function loadUserData() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
    }
}

function startNewInvestigation() {
    showNotification('Starting new investigation...', 'info');
    // Simulate starting new investigation
    setTimeout(() => {
        investigationData.balls.push({
            id: String(Date.now()).slice(-3),
            position: 0,
            status: 'active',
            speed: 2.0,
            temperature: 18,
            pressure: 2.5
        });
        updateDashboard();
        showNotification('New investigation started!', 'success');
    }, 2000);
}

function refreshData() {
    showNotification('Refreshing data...', 'info');
    updateInvestigationData();
    updateAnalysisData();
    setTimeout(() => {
        showNotification('Data refreshed!', 'success');
    }, 1000);
}

// Setup auth forms
function setupAuthForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

// Landing page functions
function initializeLandingPage() {
    setupLandingAnimations();
    setupLandingInteractions();
}

function setupLandingAnimations() {
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe all feature cards and benefit items
    document.querySelectorAll('.feature-card, .benefit-item, .testimonial-card').forEach(el => {
        observer.observe(el);
    });
}

function setupLandingInteractions() {
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Landing page navigation functions
function scrollToFeatures() {
    document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
}

function scrollToBenefits() {
    document.getElementById('benefits').scrollIntoView({ behavior: 'smooth' });
}

function scrollToDemo() {
    document.getElementById('demo').scrollIntoView({ behavior: 'smooth' });
}

function goToLogin() {
    window.location.href = 'login.html';
}

function contactSales() {
    showNotification('Contact sales feature coming soon!', 'info');
}

// Landing page authentication functions
function showAuthModal() {
    document.getElementById('authModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeAuthModal() {
    document.getElementById('authModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

function showAuthTab(tab) {
    // Hide all forms
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'none';
    
    // Remove active class from all tabs
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    
    // Show selected form and activate tab
    if (tab === 'login') {
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('loginTab').classList.add('active');
    } else {
        document.getElementById('registerForm').style.display = 'block';
        document.getElementById('registerTab').classList.add('active');
    }
}

function handleLandingLogin(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    if (email && password) {
        currentUser = {
            id: 1,
            name: 'John Doe',
            email: email,
            role: 'Senior Engineer'
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showNotification('Login successful! Welcome to Pipe Investigation Ball!', 'success');
        
        setTimeout(() => {
            closeAuthModal();
            window.location.href = 'index.html';
        }, 1500);
    } else {
        showNotification('Please fill in all fields', 'error');
    }
}

function handleLandingRegister(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const firstName = formData.get('firstName');
    const lastName = formData.get('lastName');
    const email = formData.get('email');
    const password = formData.get('password');
    const role = formData.get('role');
    
    if (firstName && lastName && email && password && role) {
        currentUser = {
            id: Date.now(),
            name: `${firstName} ${lastName}`,
            email: email,
            role: role
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showNotification('Registration successful! Welcome to Pipe Investigation Ball!', 'success');
        
        setTimeout(() => {
            closeAuthModal();
            window.location.href = 'index.html';
        }, 1500);
    } else {
        showNotification('Please fill in all fields', 'error');
    }
}

// Enhanced pipe map functionality
function updatePipeMapWithBetterLayout() {
    const pipeLine = document.querySelector('.pipe-line');
    if (!pipeLine) return;
    
    // Clear existing markers
    const existingMarkers = pipeLine.querySelectorAll('.ball-marker, .leak-marker, .blockage-marker');
    existingMarkers.forEach(marker => marker.remove());
    
    // Create a better layout system
    const markers = [];
    
    // Add ball markers with proper spacing
    investigationData.balls.forEach((ball, index) => {
        const position = (ball.position / 500) * 100;
        const marker = document.createElement('div');
        marker.className = 'ball-marker';
        marker.style.left = `${position}%`;
        marker.style.zIndex = '30';
        marker.innerHTML = `<i class="fas fa-robot"></i><span>Ball #${ball.id}</span>`;
        marker.setAttribute('data-position', ball.position);
        marker.addEventListener('click', () => showBallDetails(ball));
        pipeLine.appendChild(marker);
        markers.push({ element: marker, position: position, type: 'ball' });
    });
    
    // Add leak markers with offset to prevent overlapping
    investigationData.leaks.forEach((leak, index) => {
        const position = (leak.position / 500) * 100;
        const marker = document.createElement('div');
        marker.className = 'leak-marker';
        marker.style.left = `${position}%`;
        marker.style.zIndex = '25';
        marker.innerHTML = `<i class="fas fa-tint"></i><span>Leak</span>`;
        marker.setAttribute('data-position', leak.position);
        marker.addEventListener('click', () => showLeakDetails(leak));
        pipeLine.appendChild(marker);
        markers.push({ element: marker, position: position, type: 'leak' });
    });
    
    // Add blockage markers with offset
    investigationData.blockages.forEach((blockage, index) => {
        const position = (blockage.position / 500) * 100;
        const marker = document.createElement('div');
        marker.className = 'blockage-marker';
        marker.style.left = `${position}%`;
        marker.style.zIndex = '25';
        marker.innerHTML = `<i class="fas fa-ban"></i><span>Blockage</span>`;
        marker.setAttribute('data-position', blockage.position);
        marker.addEventListener('click', () => showBlockageDetails(blockage));
        pipeLine.appendChild(marker);
        markers.push({ element: marker, position: position, type: 'blockage' });
    });
    
    // Adjust positions to prevent overlapping
    adjustMarkerPositions(markers);
}

function adjustMarkerPositions(markers) {
    const minDistance = 20; // Increased minimum distance between markers in percentage
    const pipeWidth = 100; // Total pipe width percentage
    const verticalSpacing = 30; // Vertical spacing between markers
    
    // Sort markers by position
    markers.sort((a, b) => a.position - b.position);
    
    // Create a grid system for better positioning
    const gridPositions = [];
    const usedPositions = new Set();
    
    // Calculate optimal positions for each marker
    markers.forEach((marker, index) => {
        let optimalPosition = marker.position;
        let attempts = 0;
        const maxAttempts = 10;
        
        // Find a position that doesn't conflict with existing markers
        while (attempts < maxAttempts) {
            let hasConflict = false;
            
            // Check horizontal conflicts
            for (let usedPos of usedPositions) {
                if (Math.abs(optimalPosition - usedPos) < minDistance) {
                    hasConflict = true;
                    break;
                }
            }
            
            if (!hasConflict) {
                break;
            }
            
            // Try different positions
            optimalPosition = Math.min(pipeWidth - 10, optimalPosition + minDistance);
            attempts++;
        }
        
        // Ensure position is within bounds
        optimalPosition = Math.max(5, Math.min(pipeWidth - 10, optimalPosition));
        
        // Update marker position
        marker.position = optimalPosition;
        marker.element.style.left = `${optimalPosition}%`;
        
        // Add to used positions
        usedPositions.add(optimalPosition);
        
        // Set vertical position based on type and index
        const baseTop = marker.type === 'ball' ? -30 : 40;
        const verticalOffset = (index % 3) * verticalSpacing; // Max 3 markers per vertical level
        marker.element.style.top = `${baseTop + verticalOffset}px`;
        
        // Add z-index for proper layering
        marker.element.style.zIndex = 30 + index;
    });
    
    // Final adjustment to prevent any remaining overlaps
    for (let i = 0; i < markers.length; i++) {
        for (let j = i + 1; j < markers.length; j++) {
            const marker1 = markers[i];
            const marker2 = markers[j];
            const distance = Math.abs(marker1.position - marker2.position);
            
            if (distance < minDistance) {
                // Adjust the second marker
                const newPosition = Math.min(pipeWidth - 10, marker1.position + minDistance);
                marker2.position = newPosition;
                marker2.element.style.left = `${newPosition}%`;
            }
        }
    }
}

function showBallDetails(ball) {
    const details = `
        <div class="ball-details">
            <h3>Ball #${ball.id} Details</h3>
            <p><strong>Position:</strong> ${ball.position}m</p>
            <p><strong>Status:</strong> ${ball.status}</p>
            <p><strong>Speed:</strong> ${ball.speed} m/s</p>
            <p><strong>Temperature:</strong> ${ball.temperature}°C</p>
            <p><strong>Pressure:</strong> ${ball.pressure} bar</p>
        </div>
    `;
    showModal('Ball Details', details);
}

function showLeakDetails(leak) {
    const details = `
        <div class="leak-details">
            <h3>Leak Details</h3>
            <p><strong>Position:</strong> ${leak.position}m</p>
            <p><strong>Severity:</strong> ${leak.severity}</p>
            <p><strong>Flow Rate:</strong> ${leak.flowRate} L/min</p>
            <p><strong>Detected:</strong> ${leak.detected}</p>
        </div>
    `;
    showModal('Leak Details', details);
}

function showBlockageDetails(blockage) {
    const details = `
        <div class="blockage-details">
            <h3>Blockage Details</h3>
            <p><strong>Position:</strong> ${blockage.position}m</p>
            <p><strong>Severity:</strong> ${blockage.severity}</p>
            <p><strong>Type:</strong> ${blockage.type}</p>
            <p><strong>Size:</strong> ${blockage.size}</p>
        </div>
    `;
    showModal('Blockage Details', details);
}

function showModal(title, content) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="close-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'block';
}

// Enhanced distance calculation with better UI
function enhanceDistanceCalculator() {
    const startPoint = document.getElementById('startPoint');
    const currentPoint = document.getElementById('currentPoint');
    
    if (startPoint && currentPoint) {
        // Add real-time updates
        startPoint.addEventListener('input', () => {
            calculateDistance();
            updatePipeMapWithBetterLayout();
        });
        currentPoint.addEventListener('input', () => {
            calculateDistance();
            updatePipeMapWithBetterLayout();
        });
        
        // Add visual feedback
        const resultElement = document.getElementById('distanceResult');
        if (resultElement) {
            resultElement.addEventListener('click', () => {
                showDistanceDetails();
            });
        }
    }
}

function showDistanceDetails() {
    const startPoint = parseFloat(document.getElementById('startPoint').value) || 0;
    const currentPoint = parseFloat(document.getElementById('currentPoint').value) || 0;
    const distance = Math.abs(currentPoint - startPoint);
    
    const details = `
        <div class="distance-details">
            <h3>Distance Calculation Details</h3>
            <p><strong>Starting Point:</strong> ${startPoint}m</p>
            <p><strong>Current Position:</strong> ${currentPoint}m</p>
            <p><strong>Distance Traveled:</strong> ${distance}m</p>
            <p><strong>Progress:</strong> ${((currentPoint / 500) * 100).toFixed(1)}% of total pipe length</p>
        </div>
    `;
    showModal('Distance Details', details);
}

// Add creative features
function addCreativeFeatures() {
    // Add particle effects to hero section
    createParticleEffect();
    
    // Add typing animation to hero title
    addTypingAnimation();
    
    // Add scroll progress indicator
    addScrollProgress();
    
    // Add floating action button
    addFloatingActionButton();
}

function createParticleEffect() {
    const hero = document.querySelector('.hero-landing');
    if (!hero) return;
    
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles-container';
    particlesContainer.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
    `;
    
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: 4px;
            height: 4px;
            background: rgba(255, 255, 255, 0.5);
            border-radius: 50%;
            animation: float ${3 + Math.random() * 4}s linear infinite;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation-delay: ${Math.random() * 2}s;
        `;
        particlesContainer.appendChild(particle);
    }
    
    hero.appendChild(particlesContainer);
}

function addTypingAnimation() {
    const titleElement = document.querySelector('.hero-title');
    if (!titleElement) return;
    
    const text = titleElement.textContent;
    titleElement.textContent = '';
    
    let i = 0;
    const typeWriter = () => {
        if (i < text.length) {
            titleElement.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 100);
        }
    };
    
    setTimeout(typeWriter, 1000);
}

function addScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 0%;
        height: 3px;
        background: linear-gradient(90deg, #667eea, #764ba2);
        z-index: 9999;
        transition: width 0.3s ease;
    `;
    document.body.appendChild(progressBar);
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset;
        const docHeight = document.body.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        progressBar.style.width = scrollPercent + '%';
    });
}

function addFloatingActionButton() {
    const fab = document.createElement('button');
    fab.className = 'floating-action-btn';
    fab.innerHTML = '<i class="fas fa-arrow-up"></i>';
    fab.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 1000;
        transition: all 0.3s ease;
        opacity: 0;
        transform: translateY(100px);
    `;
    
    fab.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    document.body.appendChild(fab);
    
    // Show/hide based on scroll position
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            fab.style.opacity = '1';
            fab.style.transform = 'translateY(0)';
        } else {
            fab.style.opacity = '0';
            fab.style.transform = 'translateY(100px)';
        }
    });
}

// Update the existing updatePipeVisualization function
function updatePipeVisualization() {
    updatePipeMapWithBetterLayout();
}

// Logout functionality
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        currentUser = null;
        showNotification('Logged out successfully!', 'success');
        setTimeout(() => {
            window.location.href = 'landing.html';
        }, 1000);
    }
}

// Interactive profile features
function showStatDetails(statType) {
    let details = '';
    let title = '';
    
    switch(statType) {
        case 'investigations':
            title = 'Investigation Statistics';
            details = `
                <div class="stat-details">
                    <h3>Investigation Performance</h3>
                    <div class="detail-item">
                        <span class="detail-label">Total Investigations:</span>
                        <span class="detail-value">15</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">This Month:</span>
                        <span class="detail-value">8</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Last Month:</span>
                        <span class="detail-value">7</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Growth Rate:</span>
                        <span class="detail-value positive">+12%</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Average Duration:</span>
                        <span class="detail-value">2.5 hours</span>
                    </div>
                </div>
            `;
            break;
        case 'issues':
            title = 'Issue Detection Statistics';
            details = `
                <div class="stat-details">
                    <h3>Issue Detection Performance</h3>
                    <div class="detail-item">
                        <span class="detail-label">Total Issues Found:</span>
                        <span class="detail-value">8</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Leaks Detected:</span>
                        <span class="detail-value">5</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Blockages Found:</span>
                        <span class="detail-value">3</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">False Positives:</span>
                        <span class="detail-value">1</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Accuracy Rate:</span>
                        <span class="detail-value positive">87.5%</span>
                    </div>
                </div>
            `;
            break;
        case 'success':
            title = 'Success Rate Analysis';
            details = `
                <div class="stat-details">
                    <h3>Success Rate Performance</h3>
                    <div class="detail-item">
                        <span class="detail-label">Overall Success Rate:</span>
                        <span class="detail-value positive">95%</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Successful Investigations:</span>
                        <span class="detail-value">14/15</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Failed Investigations:</span>
                        <span class="detail-value">1/15</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Improvement:</span>
                        <span class="detail-value positive">+3%</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Industry Average:</span>
                        <span class="detail-value">78%</span>
                    </div>
                </div>
            `;
            break;
    }
    
    showModal(title, details);
}

// Enhanced profile interactions
function addProfileInteractions() {
    // Add hover effects to profile elements
    const profileElements = document.querySelectorAll('.profile-header, .profile-content');
    profileElements.forEach(element => {
        element.addEventListener('mouseenter', () => {
            element.style.transform = 'translateY(-2px)';
            element.style.boxShadow = '0 10px 30px rgba(0,0,0,0.15)';
        });
        
        element.addEventListener('mouseleave', () => {
            element.style.transform = 'translateY(0)';
            element.style.boxShadow = '0 5px 20px rgba(0,0,0,0.1)';
        });
    });
    
    // Add click animations to buttons
    const buttons = document.querySelectorAll('button, .tab-btn, .action-btn');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
    
    // Add typing animation to profile info
    animateProfileInfo();
}

function animateProfileInfo() {
    const userName = document.getElementById('userName');
    const userRole = document.getElementById('userRole');
    const userEmail = document.getElementById('userEmail');
    
    if (userName) {
        const name = userName.textContent;
        userName.textContent = '';
        typeText(userName, name, 100);
    }
    
    if (userRole) {
        setTimeout(() => {
            const role = userRole.textContent;
            userRole.textContent = '';
            typeText(userRole, role, 80);
        }, 500);
    }
    
    if (userEmail) {
        setTimeout(() => {
            const email = userEmail.textContent;
            userEmail.textContent = '';
            typeText(userEmail, email, 60);
        }, 1000);
    }
}

function typeText(element, text, speed) {
    let i = 0;
    const timer = setInterval(() => {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
        } else {
            clearInterval(timer);
        }
    }, speed);
}

// Add real-time updates to profile
function startProfileUpdates() {
    setInterval(() => {
        updateProfileStats();
        updateOnlineStatus();
    }, 30000); // Update every 30 seconds
}

function updateProfileStats() {
    // Simulate real-time stat updates
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const currentValue = parseInt(stat.textContent);
        if (Math.random() > 0.7) { // 30% chance to update
            const change = Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
            const newValue = Math.max(0, currentValue + change);
            if (newValue !== currentValue) {
                animateNumberChange(stat, currentValue, newValue);
            }
        }
    });
}

function animateNumberChange(element, from, to) {
    const duration = 1000;
    const start = Date.now();
    
    const timer = setInterval(() => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const current = Math.floor(from + (to - from) * progress);
        element.textContent = current;
        
        if (progress === 1) {
            clearInterval(timer);
        }
    }, 50);
}

function updateOnlineStatus() {
    const statusIndicator = document.querySelector('.status-indicator');
    if (statusIndicator) {
        // Simulate status changes
        if (Math.random() > 0.9) { // 10% chance to change status
            statusIndicator.classList.toggle('online');
            const statusText = statusIndicator.nextElementSibling;
            if (statusText) {
                statusText.textContent = statusIndicator.classList.contains('online') ? 'Online' : 'Away';
            }
        }
    }
}
