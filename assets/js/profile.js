document.addEventListener('DOMContentLoaded', function() {
  const mainContent = document.getElementById('main-content');
  
  // Try to get user data from localStorage
  const userDataString = localStorage.getItem('currentUser');
  
  if (!userDataString) {
    // No user logged in, show message
    mainContent.innerHTML = `
      <div class="no-account">
        <h2>Not Logged In</h2>
        <p>Please log in to view your profile information.</p>
        <div class="profile-actions">
          <button class="btn-primary" onclick="window.location.href='login.html'">Go to Login</button>
          <button class="btn-secondary" onclick="window.location.href='../index.html'">Back to Home</button>
        </div>
      </div>
    `;
    return;
  }
  
  try {
    // Parse user data
    const userData = JSON.parse(userDataString);
    
    // Create profile HTML
    mainContent.innerHTML = `
      <div class="profile-section">
        <h1>User Profile</h1>
        <div class="profile-header">
          <div class="profile-avatar">${(userData.name ? userData.name.charAt(0).toUpperCase() : 'G')}</div>
          <div class="profile-details">
            <h2>${userData.name || 'Guest User'}</h2>
            <div class="role">${userData.role || 'Member'}</div>
            <p class="last-login">Last login: ${userData.lastLogin || 'Unknown'}</p>
          </div>
        </div>
        
        <div class="profile-divider"></div>
        
        <h3 class="section-title">Account Information</h3>
        <div class="profile-info-section">
          <div class="info-card">
            <h3>Basic Information</h3>
            <div class="info-row">
              <span class="info-label">Username:</span>
              <span class="info-value">${userData.name || 'Not set'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Role:</span>
              <span class="info-value">${userData.role || 'Member'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Account created:</span>
              <span class="info-value">${userData.lastLogin || 'Unknown'}</span>
            </div>
          </div>
          
          <div class="info-card">
            <h3>Security</h3>
            <div class="info-row">
              <span class="info-label">Password:</span>
              <span class="info-value">••••••••</span>
            </div>
            <div class="info-row">
              <span class="info-label">Last password change:</span>
              <span class="info-value">N/A</span>
            </div>
          </div>
        </div>
        
        <div class="profile-divider"></div>
        
        <div class="profile-actions">
          <button id="editProfileBtn" class="btn-primary">Edit Profile</button>
          <button id="logoutBtn" class="btn-secondary">Logout</button>
          <button id="backBtn" class="btn-secondary" onclick="window.location.href='../index.html'">Back to Home</button>
        </div>
      </div>
    `;
    
    // Add event listeners
    document.getElementById('editProfileBtn').addEventListener('click', function() {
      alert('Profile editing feature will be available soon!');
    });
    
    document.getElementById('logoutBtn').addEventListener('click', function() {
      // Clear user data
      localStorage.removeItem('currentUser');
      // Redirect to login page
      window.location.href = 'login.html';
    });
    
  } catch (e) {
    console.error('Error parsing user data:', e);
    mainContent.innerHTML = `
      <div class="profile-section">
        <h1>Error</h1>
        <p>There was an error loading your profile. Please try logging in again.</p>
        <div class="profile-actions">
          <button class="btn-primary" onclick="window.location.href='login.html'">Go to Login</button>
          <button class="btn-secondary" onclick="window.location.href='../index.html'">Back to Home</button>
        </div>
      </div>
    `;
  }
});
