// Dashboard JavaScript for UsefulHadzNexus Ltd

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (!isUserLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    // Initialize dashboard
    initDashboard();
    loadDashboardData();
    loadUserProfile();
});

// Initialize dashboard
function initDashboard() {
    // Add event listeners for sidebar navigation
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    sidebarItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('href').substring(1);
            showSection(sectionId);
            
            // Update active state
            sidebarItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Initialize user menu
    initUserMenu();
    
    // Initialize modals
    initModals();
}

// Load dashboard data
function loadDashboardData() {
    const userSession = getUserSession();
    if (!userSession) return;
    
    const userData = getUserData(userSession.email);
    if (!userData) return;
    
    // Update stats
    updateDashboardStats(userData);
    
    // Load recent activity
    loadRecentActivity(userData);
    
    // Load user services
    loadUserServices(userData);
    
    // Load bookings
    loadUserBookings(userData);
    
    // Load documents
    loadUserDocuments(userData);
    
    // Load payments
    loadUserPayments(userData);
    
    // Load support tickets
    loadSupportTickets(userData);
}

// Load user profile
function loadUserProfile() {
    const userSession = getUserSession();
    if (!userSession) return;
    
    const userData = getUserData(userSession.email);
    if (!userData) return;
    
    // Update user name and role
    document.getElementById('userName').textContent = `${userData.firstName} ${userData.lastName}`;
    document.getElementById('userRole').textContent = userData.userType === 'business' ? 'Business User' : 'Individual User';
}

// Update dashboard statistics
function updateDashboardStats(userData) {
    const bookings = userData.bookings || [];
    const activeBookings = bookings.filter(b => b.status === 'confirmed' || b.status === 'pending').length;
    const pendingRequests = bookings.filter(b => b.status === 'pending').length;
    const completedBookings = bookings.filter(b => b.status === 'completed');
    
    // Calculate total spent
    const totalSpent = completedBookings.reduce((sum, booking) => {
        return sum + (parseFloat(booking.amount) || 0);
    }, 0);
    
    // Calculate average rating
    const ratings = completedBookings.map(b => parseFloat(b.rating) || 0).filter(r => r > 0);
    const avgRating = ratings.length > 0 ? 
        (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1) : '0.0';
    
    // Update UI
    document.getElementById('activeBookings').textContent = activeBookings;
    document.getElementById('pendingRequests').textContent = pendingRequests;
    document.getElementById('totalSpent').textContent = `$${totalSpent.toFixed(2)}`;
    document.getElementById('avgRating').textContent = avgRating;
}

// Load recent activity
function loadRecentActivity(userData) {
    const activityContainer = document.getElementById('recentActivity');
    const activities = userData.activities || [];
    
    if (activities.length === 0) {
        activityContainer.innerHTML = `
            <div class="activity-item">
                <div class="activity-content">
                    <p class="activity-description">No recent activity to display.</p>
                </div>
            </div>
        `;
        return;
    }
    
    // Sort activities by date (newest first)
    const sortedActivities = activities.sort((a, b) => 
        new Date(b.timestamp) - new Date(a.timestamp)
    );
    
    // Display last 5 activities
    const recentActivities = sortedActivities.slice(0, 5);
    
    activityContainer.innerHTML = recentActivities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon ${activity.type}">
                <i class="${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">${activity.title}</div>
                <div class="activity-description">${activity.description}</div>
                <div class="activity-time">${formatTimeAgo(activity.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

// Load user services
function loadUserServices(userData) {
    const servicesContainer = document.getElementById('userServices');
    const services = userData.services || [];
    
    if (services.length === 0) {
        servicesContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-concierge-bell"></i>
                <h3>No Services Yet</h3>
                <p>You haven't subscribed to any services yet.</p>
                <button class="btn btn-primary" onclick="showBookingModal()">
                    Explore Services
                </button>
            </div>
        `;
        return;
    }
    
    servicesContainer.innerHTML = services.map(service => `
        <div class="service-card">
            <div class="service-header">
                <h4>${service.name}</h4>
                <span class="service-status status-${service.status}">
                    ${service.status}
                </span>
            </div>
            <p>${service.description}</p>
            <div class="service-details">
                <p><strong>Start Date:</strong> ${formatDate(service.startDate)}</p>
                <p><strong>Next Billing:</strong> ${formatDate(service.nextBilling)}</p>
                <p><strong>Amount:</strong> $${service.amount}/month</p>
            </div>
            <div class="service-actions">
                <button class="btn btn-outline" onclick="manageService('${service.id}')">
                    Manage
                </button>
                <button class="btn btn-danger" onclick="cancelService('${service.id}')">
                    Cancel
                </button>
            </div>
        </div>
    `).join('');
}

// Load user bookings
function loadUserBookings(userData) {
    const bookingsContainer = document.getElementById('bookingsList');
    const bookings = userData.bookings || [];
    
    if (bookings.length === 0) {
        bookingsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-check"></i>
                <h3>No Bookings Yet</h3>
                <p>You haven't made any bookings yet.</p>
                <button class="btn btn-primary" onclick="showBookingModal()">
                    Make a Booking
                </button>
            </div>
        `;
        return;
    }
    
    displayBookings(bookings);
}

// Display bookings with filtering
function displayBookings(bookings, filter = 'all') {
    const bookingsContainer = document.getElementById('bookingsList');
    
    let filteredBookings = bookings;
    if (filter !== 'all') {
        filteredBookings = bookings.filter(booking => booking.status === filter);
    }
    
    if (filteredBookings.length === 0) {
        bookingsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-check"></i>
                <h3>No ${filter === 'all' ? '' : filter} Bookings</h3>
                <p>No bookings match the selected filter.</p>
            </div>
        `;
        return;
    }
    
    bookingsContainer.innerHTML = filteredBookings.map(booking => `
        <div class="booking-item">
            <div class="booking-info">
                <h4>${booking.service}</h4>
                <p><strong>Date:</strong> ${formatDate(booking.date)} at ${booking.time}</p>
                <p><strong>Status:</strong> <span class="booking-status status-${booking.status}">${booking.status}</span></p>
                <p><strong>Amount:</strong> $${booking.amount || '0.00'}</p>
            </div>
            <div class="booking-actions">
                ${booking.status === 'pending' ? `
                    <button class="btn btn-primary" onclick="confirmBooking('${booking.id}')">
                        Confirm
                    </button>
                    <button class="btn btn-danger" onclick="cancelBooking('${booking.id}')">
                        Cancel
                    </button>
                ` : booking.status === 'confirmed' ? `
                    <button class="btn btn-outline" onclick="rescheduleBooking('${booking.id}')">
                        Reschedule
                    </button>
                    <button class="btn btn-danger" onclick="cancelBooking('${booking.id}')">
                        Cancel
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// Filter bookings
function filterBookings() {
    const filter = document.getElementById('bookingFilter').value;
    const userSession = getUserSession();
    const userData = getUserData(userSession.email);
    loadUserBookings(userData);
    
    // Re-apply filter after loading
    setTimeout(() => {
        displayBookings(userData.bookings || [], filter);
    }, 100);
}

// Load user documents
function loadUserDocuments(userData) {
    const documentsContainer = document.getElementById('documentsGrid');
    const documents = userData.documents || [];
    
    if (documents.length === 0) {
        documentsContainer.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <i class="fas fa-file-alt"></i>
                <h3>No Documents</h3>
                <p>You haven't uploaded any documents yet.</p>
                <button class="btn btn-primary" onclick="uploadDocument()">
                    Upload Document
                </button>
            </div>
        `;
        return;
    }
    
    documentsContainer.innerHTML = documents.map(doc => `
        <div class="document-card">
            <div class="document-icon">
                <i class="${getFileIcon(doc.type)}"></i>
            </div>
            <div class="document-name">${doc.name}</div>
            <div class="document-date">Uploaded ${formatDate(doc.uploadDate)}</div>
            <div class="document-actions">
                <button class="btn btn-outline" onclick="downloadDocument('${doc.id}')">
                    <i class="fas fa-download"></i>
                </button>
                <button class="btn btn-danger" onclick="deleteDocument('${doc.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Load user payments
function loadUserPayments(userData) {
    const paymentsContainer = document.getElementById('paymentsList');
    const payments = userData.payments || [];
    
    // Update summary
    const totalPayments = payments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);
    document.getElementById('totalPayments').textContent = `$${totalPayments.toFixed(2)}`;
    document.getElementById('paymentMethods').textContent = userData.paymentMethods?.length || 0;
    
    if (payments.length === 0) {
        paymentsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-credit-card"></i>
                <h3>No Payment History</h3>
                <p>You haven't made any payments yet.</p>
            </div>
        `;
        return;
    }
    
    paymentsContainer.innerHTML = payments.map(payment => `
        <div class="payment-item">
            <div class="payment-details">
                <h4>${payment.description}</h4>
                <p>${formatDate(payment.date)} • ${payment.method}</p>
            </div>
            <div class="payment-amount">$${parseFloat(payment.amount).toFixed(2)}</div>
        </div>
    `).join('');
}

// Load support tickets
function loadSupportTickets(userData) {
    const ticketsContainer = document.getElementById('supportTickets');
    const tickets = userData.supportTickets || [];
    
    if (tickets.length === 0) {
        ticketsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-headset"></i>
                <h3>No Support Tickets</h3>
                <p>You haven't created any support tickets yet.</p>
                <button class="btn btn-primary" onclick="showSupportModal()">
                    Create Ticket
                </button>
            </div>
        `;
        return;
    }
    
    ticketsContainer.innerHTML = tickets.map(ticket => `
        <div class="ticket-item">
            <div class="ticket-info">
                <h4>${ticket.subject}</h4>
                <p>Status: <span class="ticket-status status-${ticket.status}">${ticket.status}</span></p>
                <p>Created: ${formatDate(ticket.createdAt)}</p>
            </div>
            <div class="ticket-actions">
                <button class="btn btn-outline" onclick="viewTicket('${ticket.id}')">
                    View
                </button>
            </div>
        </div>
    `).join('');
}

// Show section
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.dashboard-section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

// Initialize user menu
function initUserMenu() {
    const userAvatar = document.getElementById('userAvatar');
    if (userAvatar) {
        userAvatar.addEventListener('click', function(e) {
            e.stopPropagation();
            const dropdown = this.nextElementSibling;
            dropdown.classList.toggle('show');
        });
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function() {
        const dropdowns = document.querySelectorAll('.dropdown-menu');
        dropdowns.forEach(dropdown => dropdown.classList.remove('show'));
    });
}

// Initialize modals
function initModals() {
    // Modal functionality will be added here
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
        return 'Just now';
    } else if (diffInHours < 24) {
        return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
        const diffInDays = Math.floor(diffInHours / 24);
        return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    }
}

function getActivityIcon(type) {
    const icons = {
        'booking': 'fas fa-calendar-check',
        'payment': 'fas fa-credit-card',
        'document': 'fas fa-file-alt',
        'support': 'fas fa-headset',
        'profile': 'fas fa-user',
        'service': 'fas fa-concierge-bell'
    };
    return icons[type] || 'fas fa-info-circle';
}

function getFileIcon(fileType) {
    const icons = {
        'pdf': 'fas fa-file-pdf',
        'doc': 'fas fa-file-word',
        'docx': 'fas fa-file-word',
        'xls': 'fas fa-file-excel',
        'xlsx': 'fas fa-file-excel',
        'jpg': 'fas fa-file-image',
        'jpeg': 'fas fa-file-image',
        'png': 'fas fa-file-image',
        'txt': 'fas fa-file-alt'
    };
    return icons[fileType.toLowerCase()] || 'fas fa-file';
}

// Dashboard actions
function showBookingModal(serviceType = null) {
    // Implementation for booking modal
    console.log('Show booking modal for:', serviceType);
}

function showSupportModal(category = null) {
    // Implementation for support modal
    console.log('Show support modal for:', category);
}

function showProfileModal() {
    // Implementation for profile modal
    console.log('Show profile modal');
}

function showSettingsModal() {
    // Implementation for settings modal
    console.log('Show settings modal');
}

function confirmBooking(bookingId) {
    // Implementation for confirming booking
    console.log('Confirm booking:', bookingId);
}

function cancelBooking(bookingId) {
    // Implementation for cancelling booking
    console.log('Cancel booking:', bookingId);
}

function rescheduleBooking(bookingId) {
    // Implementation for rescheduling booking
    console.log('Reschedule booking:', bookingId);
}

function manageService(serviceId) {
    // Implementation for managing service
    console.log('Manage service:', serviceId);
}

function cancelService(serviceId) {
    // Implementation for cancelling service
    console.log('Cancel service:', serviceId);
}

function uploadDocument() {
    // Implementation for uploading document
    console.log('Upload document');
}

function downloadDocument(documentId) {
    // Implementation for downloading document
    console.log('Download document:', documentId);
}

function deleteDocument(documentId) {
    // Implementation for deleting document
    console.log('Delete document:', documentId);
}

function viewTicket(ticketId) {
    // Implementation for viewing ticket
    console.log('View ticket:', ticketId);
}

function logout() {
    clearUserSession();
    window.location.href = 'login.html';
}

// Add some sample data for demonstration
function addSampleData() {
    const userSession = getUserSession();
    if (!userSession) return;
    
    const userData = getUserData(userSession.email);
    if (!userData) return;
    
    // Add sample activities if none exist
    if (!userData.activities || userData.activities.length === 0) {
        userData.activities = [
            {
                id: 'act_1',
                type: 'booking',
                title: 'Real Estate Consultation',
                description: 'Booked consultation for property evaluation',
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'act_2',
                type: 'payment',
                title: 'Payment Received',
                description: 'Payment of $250 processed successfully',
                timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
    }
    
    // Add sample bookings if none exist
    if (!userData.bookings || userData.bookings.length === 0) {
        userData.bookings = [
            {
                id: 'book_1',
                service: 'Real Estate',
                date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                time: '14:00',
                status: 'confirmed',
                amount: '150.00',
                rating: 0
            },
            {
                id: 'book_2',
                service: 'Cleaning Services',
                date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
                time: '10:00',
                status: 'pending',
                amount: '80.00',
                rating: 0
            }
        ];
    }
    
    // Add sample documents if none exist
    if (!userData.documents || userData.documents.length === 0) {
        userData.documents = [
            {
                id: 'doc_1',
                name: 'Service Agreement.pdf',
                type: 'pdf',
                uploadDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'doc_2',
                name: 'Property Evaluation.jpg',
                type: 'jpg',
                uploadDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
    }
    
    // Add sample payments if none exist
    if (!userData.payments || userData.payments.length === 0) {
        userData.payments = [
            {
                id: 'pay_1',
                description: 'Real Estate Consultation',
                amount: '150.00',
                date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                method: 'Credit Card'
            },
            {
                id: 'pay_2',
                description: 'Monthly Cleaning Service',
                amount: '80.00',
                date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
                method: 'Bank Transfer'
            }
        ];
    }
    
    updateUserData(userData);
}

// Initialize dashboard with sample data if empty
setTimeout(addSampleData, 1000);