document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in
  const currentUser = localStorage.getItem('currentUser');
  const authLinks = document.querySelectorAll('.auth-required');
  const adminOnlyLinks = document.querySelectorAll('.admin-only');
  
  if (!currentUser) {
    // Hide authenticated-only nav links if not logged in
    authLinks.forEach(link => link.style.display = 'none');
    adminOnlyLinks.forEach(link => link.style.display = 'none');
    document.getElementById('loginLink').style.display = 'inline-block';
  } else {
    // Show authenticated-only nav links if logged in
    authLinks.forEach(link => link.style.display = 'inline-block');
    
    // Check if user is admin
    try {
      const userData = JSON.parse(currentUser);
      const isAdmin = userData.role === 'Administrator' || userData.role === 'Admin';
      
      // Hide admin-only links for non-admin users
      if (!isAdmin) {
        adminOnlyLinks.forEach(link => link.style.display = 'none');
      }
    } catch (e) {
      console.error('Error parsing user data:', e);
    }
    
    document.getElementById('loginLink').style.display = 'none';

    // Setup logout functionality for the logout button in the user info section
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
      e.preventDefault();
      localStorage.removeItem('currentUser');
      localStorage.removeItem('userRole');
      window.location.href = 'pages/login.html';
    });
  }
  
  // Try to get user data from localStorage
  const userDataString = localStorage.getItem('currentUser');
  
  if (userDataString) {
    try {
      const userData = JSON.parse(userDataString);
      
      // Update the UI with user data
      document.getElementById('userAvatar').textContent = userData.name ? userData.name.charAt(0).toUpperCase() : 'G';
      document.getElementById('userName').textContent = userData.name || 'Guest User';
      document.getElementById('userDetails').textContent = userData.role ? 
        `${userData.role} • Last login: ${userData.lastLogin}` : 'Please log in for full access';
        
      // Update dashboard based on role
      const isAdmin = userData.role === 'Administrator';
      
      // Update dashboard title and badge based on role
      document.getElementById('dashboardTitle').textContent = isAdmin ? 'Admin Dashboard' : 'Staff Dashboard';
      document.getElementById('roleBadge').textContent = isAdmin ? 'ADMIN ACCESS' : 'STAFF ACCESS';
      document.getElementById('roleBadge').className = isAdmin ? 'admin-badge admin-role-badge' : 'admin-badge staff-role-badge';
      
      // Update welcome message based on role
      if (isAdmin) {
        document.getElementById('welcomeMessage').innerHTML = 
          '<strong>Administrator Dashboard</strong>: Welcome to the complete management system for Gladiators Gym. ' + 
          'As an administrator, you have full access to all system features including member management, ' + 
          'staff administration, equipment tracking, financial records, and system configuration.';
      } else {
        document.getElementById('welcomeMessage').innerHTML = 
          '<strong>Staff Dashboard</strong>: Welcome to the Gladiators Gym staff portal. ' + 
          'You have access to daily operations including member check-ins, class schedules, ' + 
          'and member information. Use the dashboard below to navigate to your available features.';
      }
      
      // Show the appropriate dashboard
      if (isAdmin) {
        document.getElementById('adminCards').style.display = 'grid';
        document.getElementById('staffCards').style.display = 'none';
      } else {
        document.getElementById('adminCards').style.display = 'none';
        document.getElementById('staffCards').style.display = 'grid';
      }
      
    } catch (e) {
      console.error('Error parsing user data:', e);
      showDefaultDashboard();
    }
  } else {
    // No user data found, show default view
    showDefaultDashboard();
  }
  
  // Handle profile button
  document.getElementById('profileBtn').addEventListener('click', function() {
    // Get current user data
    const userDataString = localStorage.getItem('currentUser');
    
    if (userDataString) {
      // If user is logged in, redirect to profile page
      window.location.href = 'pages/profile.html';
    } else {
      // If not logged in, prompt to login
      alert('Please log in to view your profile');
      window.location.href = 'pages/login.html';
    }
  });
  
  // Handle logout button
  document.getElementById('logoutBtn').addEventListener('click', function() {
    // Clear user data
    localStorage.removeItem('currentUser');
    // Redirect to login page
    window.location.href = 'pages/login.html';
  });
  
  // Scroll down button
  document.getElementById('scrollDown').addEventListener('click', function() {
    document.getElementById('adminPanel').scrollIntoView({ behavior: 'smooth' });
  });
  
  // Make cards clickable
  makeCardsClickable();
  
  // Add statistics to cards if database is available
  if (window.GymDB) {
    updateAllCardStats();
  }
});

// Function to show default dashboard (not logged in)
function showDefaultDashboard() {
  document.getElementById('dashboardTitle').textContent = 'Gym Management System';
  document.getElementById('roleBadge').textContent = 'LOGIN REQUIRED';
  document.getElementById('welcomeMessage').textContent = 
    'Welcome to Gladiators Gym management system. Please log in to access your dashboard.';
  
  // Show admin cards as default but disable interactions
  document.getElementById('adminCards').style.display = 'grid';
  document.getElementById('staffCards').style.display = 'none';
  
  // Add login overlay to all cards
  const cards = document.querySelectorAll('.admin-card');
  cards.forEach(card => {
    // Add semi-transparent overlay
    card.style.opacity = '0.6';
    card.style.pointerEvents = 'none';
    
    // Add login message
    const loginMsg = document.createElement('div');
    loginMsg.textContent = 'Login Required';
    loginMsg.style.position = 'absolute';
    loginMsg.style.top = '50%';
    loginMsg.style.left = '50%';
    loginMsg.style.transform = 'translate(-50%, -50%)';
    loginMsg.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
    loginMsg.style.padding = '8px 16px';
    loginMsg.style.borderRadius = '4px';
    loginMsg.style.fontWeight = 'bold';
    loginMsg.style.zIndex = '10';
    
    card.appendChild(loginMsg);
  });
  
  // Make login button prominent
  const loginLink = document.createElement('a');
  loginLink.href = 'pages/login.html';
  loginLink.className = 'login-cta';
  loginLink.textContent = 'Log In to Access Features';
  loginLink.style.display = 'block';
  loginLink.style.width = '300px';
  loginLink.style.margin = '2rem auto 0';
  loginLink.style.padding = '1rem';
  loginLink.style.backgroundColor = 'var(--primary)';
  loginLink.style.color = 'white';
  loginLink.style.textAlign = 'center';
  loginLink.style.borderRadius = '8px';
  loginLink.style.fontWeight = 'bold';
  loginLink.style.textDecoration = 'none';
  loginLink.style.boxShadow = '0 4px 15px rgba(255, 140, 0, 0.4)';
  
  document.getElementById('adminPanel').appendChild(loginLink);
}

// Make all admin cards clickable
function makeCardsClickable() {
  const allCards = document.querySelectorAll('.admin-card');
  allCards.forEach(card => {
    const link = card.querySelector('a.card-button');
    if (!link) return;
    
    const linkHref = link.getAttribute('href');
    
    // Make the entire card clickable
    card.addEventListener('click', function(e) {
      // Don't trigger if the actual button was clicked
      if (e.target.tagName === 'A' || e.target.closest('a')) {
        return;
      }
      
      // Create ripple effect
      const ripple = document.createElement('div');
      ripple.className = 'card-ripple';
      ripple.style.position = 'absolute';
      ripple.style.top = `${e.offsetY}px`;
      ripple.style.left = `${e.offsetX}px`;
      ripple.style.width = '20px';
      ripple.style.height = '20px';
      ripple.style.background = 'rgba(255, 255, 255, 0.3)';
      ripple.style.borderRadius = '50%';
      ripple.style.transform = 'translate(-50%, -50%)';
      ripple.style.animation = 'card-ripple 0.6s linear';
      this.appendChild(ripple);
      
      // Remove ripple after animation
      setTimeout(() => {
        ripple.remove();
      }, 600);
      
      // Navigate after a short delay for the animation
      setTimeout(() => {
        window.location.href = linkHref;
      }, 150);
    });
    
    // Add click-related styling
    card.style.cursor = 'pointer';
  });
}

// Update statistics on all cards
function updateAllCardStats() {
  // Update admin cards
  updateCardStats('Members', GymDB.getAll(GymDB.collections.members).length);
  updateCardStats('Staff', GymDB.getAll(GymDB.collections.staff).length);
  updateCardStats('Equipment', GymDB.getAll(GymDB.collections.equipment).length);
  updateCardStats('Trainers', GymDB.getAll(GymDB.collections.trainers).length);
  updateCardStats('Schedule', GymDB.getAll(GymDB.collections.schedules).length);
  
  // Update staff cards with today's stats
  updateTodayStats();
}

// Update today's statistics for staff dashboard
function updateTodayStats() {
  const today = new Date().toISOString().split('T')[0];
  
  // Today's check-ins (if attendance collection exists)
  if (GymDB.collections.attendance) {
    const attendance = GymDB.getAll(GymDB.collections.attendance);
    const todayCheckIns = attendance.filter(record => record.checkInTime.startsWith(today)).length;
    addStatsPill('Daily Check-ins', `${todayCheckIns} today`);
  }
  
  // Today's classes
  if (GymDB.collections.schedules) {
    const schedules = GymDB.getAll(GymDB.collections.schedules);
    const todayClasses = schedules.filter(schedule => schedule.date === today).length;
    addStatsPill('Today\'s Classes', `${todayClasses} classes`);
  }
  
  // Update trainer card with count of trainers
  if (GymDB.collections.trainers) {
    const trainers = GymDB.getAll(GymDB.collections.trainers).length;
    addStatsPill('Today\'s Trainers', `${trainers} trainers`);
  }
}

// Add a stats pill to a card
function addStatsPill(cardTitle, statText) {
  const cards = document.querySelectorAll('#staffCards .admin-card');
  for (const card of cards) {
    const title = card.querySelector('h3').textContent;
    if (title === cardTitle) {
      const statsPill = document.createElement('div');
      statsPill.className = 'stats-pill';
      statsPill.textContent = statText;
      card.appendChild(statsPill);
      break;
    }
  }
}

function updateCardStats(cardTitle, count) {
  // Find the card with this title
  const allCards = document.querySelectorAll('.admin-card');
  for (const card of allCards) {
    const title = card.querySelector('h3').textContent;
    if (title === cardTitle) {
      // Add stats to the card
      const p = card.querySelector('p');
      p.innerHTML = p.innerHTML + `<br><strong>${count}</strong> records in database`;
      break;
    }
  }
}

// Format currency in INR
function formatCurrencyINR(amount) {
  return '₹ ' + parseFloat(amount).toLocaleString('en-IN');
}

// Function to update dashboard stats
function updateDashboardStats() {
  // Get data from database
  const members = GymDB.getAll(GymDB.collections.members);
  const trainers = GymDB.getAll(GymDB.collections.trainers);
  const equipment = GymDB.getAll(GymDB.collections.equipment);
  const schedules = GymDB.getAll(GymDB.collections.schedules);
  const staff = GymDB.getAll(GymDB.collections.staff);
  
  // Update member stats
  document.getElementById('totalMembers').textContent = members.length;
  
  // Calculate active members
  const activeMembers = members.filter(member => member.status !== 'Inactive').length;
  document.getElementById('activeMembers').textContent = activeMembers;
  
  // Calculate total monthly membership revenue
  const membershipRevenue = members.reduce((total, member) => {
    return total + (member.fees || 0);
  }, 0);
  document.getElementById('membershipRevenue').textContent = formatCurrencyINR(membershipRevenue);
  
  // Update equipment stats
  document.getElementById('totalEquipment').textContent = equipment.length;
  
  // Calculate total equipment value
  const equipmentValue = equipment.reduce((total, item) => {
    return total + (item.price * item.quantity || 0);
  }, 0);
  document.getElementById('equipmentValue').textContent = formatCurrencyINR(equipmentValue);
  
  // Update staff stats
  document.getElementById('totalStaff').textContent = staff.length;
  
  // Calculate total staff salary
  const staffSalary = staff.reduce((total, staff) => {
    return total + (staff.salary || 0);
  }, 0);
  document.getElementById('staffSalary').textContent = formatCurrencyINR(staffSalary);
  
  // Update trainer stats
  document.getElementById('totalTrainers').textContent = trainers.length;
  
  // Calculate trainer salary budget
  const trainerSalary = trainers.reduce((total, trainer) => {
    return total + (trainer.salary || 0);
  }, 0);
  document.getElementById('trainerSalary').textContent = formatCurrencyINR(trainerSalary);
  
  // Update class stats
  document.getElementById('totalClasses').textContent = schedules.length;
  
  // Calculate upcoming classes (today or later)
  const today = new Date().toISOString().split('T')[0];
  const upcomingClasses = schedules.filter(schedule => schedule.date >= today).length;
  document.getElementById('upcomingClasses').textContent = upcomingClasses;
  
  // Calculate class revenue potential (total capacity * fee)
  const classRevenue = schedules.reduce((total, schedule) => {
    return total + ((schedule.capacity || 0) * (schedule.fee || 0));
  }, 0);
  document.getElementById('classRevenue').textContent = formatCurrencyINR(classRevenue);
  
  // Calculate total monthly revenue (membership + class)
  const totalRevenue = membershipRevenue + classRevenue;
  document.getElementById('totalRevenue').textContent = formatCurrencyINR(totalRevenue);
  
  // Calculate total expenses (staff salary + trainer salary)
  const totalExpenses = staffSalary + trainerSalary;
  document.getElementById('totalExpenses').textContent = formatCurrencyINR(totalExpenses);
  
  // Calculate profit
  const profit = totalRevenue - totalExpenses;
  document.getElementById('profit').textContent = formatCurrencyINR(profit);
  
  // Set profit color based on value
  const profitElement = document.getElementById('profit');
  if (profit > 0) {
    profitElement.style.color = '#4caf50';
  } else if (profit < 0) {
    profitElement.style.color = '#f44336';
  } else {
    profitElement.style.color = '#ff9800';
  }
}
