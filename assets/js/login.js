document.addEventListener('DOMContentLoaded', function() {
  // Check if already logged in
  const currentUser = localStorage.getItem('currentUser');
  if (currentUser) {
    // Redirect to homepage if already logged in
    window.location.href = '../index.html';
    return;
  }
  
  // Handle login button click
  const loginButton = document.getElementById('loginButton');
  loginButton.addEventListener('click', handleLogin);
  
  // Handle enter key press in password field
  const passwordInput = document.getElementById('password');
  passwordInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      handleLogin();
    }
  });
  
  function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorMessage = document.getElementById('loginError');
    
    // Validate input
    if (!username || !password) {
      errorMessage.textContent = 'Please enter both username and password.';
      errorMessage.style.display = 'block';
      return;
    }
    
    // Try to login
    const user = GymDB.login(username, password);
    
    if (user) {
      // Store user info in localStorage
      localStorage.setItem('currentUser', JSON.stringify(user));
      localStorage.setItem('userRole', user.role);
      
      // Redirect to homepage
      window.location.href = '../index.html';
    } else {
      // Show error message
      errorMessage.textContent = 'Invalid username or password. Please try again.';
      errorMessage.style.display = 'block';
      
      // Clear password field
      document.getElementById('password').value = '';
    }
  }
  
  // Demo credentials helper (for testing only)
  document.querySelector('.login-container h2').addEventListener('dblclick', function() {
    const users = GymDB.getAll(GymDB.collections.users);
    if (users.length > 0) {
      const adminUser = users.find(u => u.role === 'Admin') || users[0];
      document.getElementById('username').value = adminUser.username;
      document.getElementById('password').value = adminUser.password;
      console.log('Demo credentials loaded');
    }
  });
});
