document.addEventListener('DOMContentLoaded', function() {
  // Check if database is initialized
  if (window.GymDB) {
    // Apply wide layout CSS
    GymDB.applyWideLayoutCSS();
    displayStaffList();
  } else {
    console.error('Database not initialized');
    const errorMsg = document.createElement('div');
    errorMsg.style.backgroundColor = 'rgba(244, 67, 54, 0.1)';
    errorMsg.style.padding = '15px';
    errorMsg.style.borderRadius = '5px';
    errorMsg.style.borderLeft = '4px solid #F44336';
    errorMsg.style.marginBottom = '20px';
    errorMsg.innerHTML = '<h3 style="margin-top:0; color: #F44336;">Error</h3><p>Database not initialized. Please refresh the page or contact support.</p>';
    document.getElementById('staffListContainer').appendChild(errorMsg);
  }
  
  // Set up event listeners for buttons
  document.getElementById('showRegistrationFormBtn').addEventListener('click', function() {
    document.getElementById('staffListContainer').style.display = 'none';
    document.getElementById('staffForm').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'none';
    
    // Reset the form
    document.getElementById('staffForm').reset();
    
    // Set today's date as default for join date
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('joinDate').value = today;
    
    // Clear calculated fields
    document.getElementById('totalAmount').value = '';
  });
  
  document.getElementById('cancelBtn').addEventListener('click', function() {
    document.getElementById('staffForm').style.display = 'none';
    document.getElementById('staffListContainer').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'block';
  });
  
  // Add event listeners for form calculations
  document.getElementById('membershipType').addEventListener('change', function() {
    console.log('Membership type changed, calculating...');
    calculateExpiry();
  });
  
  document.getElementById('membershipDuration').addEventListener('change', function() {
    console.log('Membership duration changed, handling...');
    handleDurationChange();
  });
  
  document.getElementById('joinDate').addEventListener('change', function() {
    console.log('Join date changed, calculating...');
    calculateExpiry();
  });
  
  document.getElementById('customEndDate').addEventListener('change', function() {
    console.log('Custom end date changed, updating price...');
    updatePriceForCustomDuration();
  });
});

function displayStaffList() {
  const staffContainer = document.getElementById('staffListContainer');
  staffContainer.innerHTML = ''; // Clear the container
  
  // Get all staff members
  const staffMembers = GymDB.getAll(GymDB.collections.staff);
  
  // Calculate stats
  const roleCount = {};
  let totalSalary = 0;
  
  staffMembers.forEach(staff => {
    // Count roles
    if (staff.designation) {
      roleCount[staff.designation] = (roleCount[staff.designation] || 0) + 1;
    }
    
    // Add salary (assuming salary field exists)
    if (staff.salary) {
      totalSalary += parseFloat(staff.salary);
    }
  });
  
  // Add stats section
  const statsSection = document.createElement('div');
  statsSection.className = 'stats-section';
  
  // Total staff stat
  const totalStaffStat = document.createElement('div');
  totalStaffStat.className = 'stat-card';
  totalStaffStat.innerHTML = `
    <i class="fas fa-user-tie" style="font-size: 2rem; color: #FF8C00;"></i>
    <div class="stat-value">${staffMembers.length}</div>
    <div class="stat-label">Total Staff</div>
  `;
  
  // Role distribution stat
  const rolesStat = document.createElement('div');
  rolesStat.className = 'stat-card';
  rolesStat.innerHTML = `
    <i class="fas fa-sitemap" style="font-size: 2rem; color: #FF8C00;"></i>
    <div class="stat-value">${Object.keys(roleCount).length}</div>
    <div class="stat-label">Different Roles</div>
  `;
  
  // Average tenure stat (if join date is available)
  const tenureStat = document.createElement('div');
  tenureStat.className = 'stat-card';
  
  // Calculate average tenure if join dates exist
  let avgTenure = "N/A";
  let staffWithJoinDate = 0;
  let totalDays = 0;
  
  staffMembers.forEach(staff => {
    if (staff.joinDate) {
      const joinDate = new Date(staff.joinDate);
      const today = new Date();
      const daysEmployed = Math.floor((today - joinDate) / (1000 * 60 * 60 * 24));
      totalDays += daysEmployed;
      staffWithJoinDate++;
    }
  });
  
  if (staffWithJoinDate > 0) {
    avgTenure = Math.floor(totalDays / staffWithJoinDate);
  }
  
  tenureStat.innerHTML = `
    <i class="fas fa-calendar-alt" style="font-size: 2rem; color: #FF8C00;"></i>
    <div class="stat-value">${avgTenure === "N/A" ? "N/A" : avgTenure}</div>
    <div class="stat-label">${avgTenure === "N/A" ? "Avg. Tenure" : "Avg. Days Employed"}</div>
  `;
  
  statsSection.appendChild(totalStaffStat);
  statsSection.appendChild(rolesStat);
  statsSection.appendChild(tenureStat);
  staffContainer.appendChild(statsSection);
  
  // Add title and stats
  const statsDiv = document.createElement('div');
  statsDiv.style.backgroundColor = 'rgba(255, 140, 0, 0.1)';
  statsDiv.style.padding = '15px';
  statsDiv.style.borderRadius = '5px';
  statsDiv.style.marginBottom = '20px';
  statsDiv.style.textAlign = 'center';
  
  const title = document.createElement('h3');
  title.textContent = 'Staff List';
  title.style.color = '#FF8C00';
  title.style.marginTop = '0';
  
  const statsText = document.createElement('p');
  statsText.textContent = `${staffMembers.length} total staff members`;
  statsText.style.marginBottom = '0';
  
  statsDiv.appendChild(title);
  statsDiv.appendChild(statsText);
  staffContainer.appendChild(statsDiv);
  
  if (staffMembers.length === 0) {
    const noStaff = document.createElement('p');
    noStaff.textContent = 'No staff members found. Use the button below to add staff.';
    noStaff.style.textAlign = 'center';
    noStaff.style.color = '#b0b0b0';
    noStaff.style.padding = '20px';
    staffContainer.appendChild(noStaff);
  } else {
    // Create responsive table
    const tableWrapper = document.createElement('div');
    tableWrapper.style.overflowX = 'auto';
    
    const table = document.createElement('table');
    
    // Create table header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    
    const headers = ['Name', 'Designation', 'Gender', 'Email', 'Phone', 'Actions'];
    
    headers.forEach(headerText => {
      const th = document.createElement('th');
      th.textContent = headerText;
      headerRow.appendChild(th);
    });
    
    thead.appendChild(headerRow);
    table.appendChild(thead);
    
    // Create table body
    const tbody = document.createElement('tbody');
    
    staffMembers.forEach(staff => {
      const row = document.createElement('tr');
      
      // Name cell
      const nameCell = document.createElement('td');
      nameCell.textContent = `${staff.firstName} ${staff.lastName}`;
      row.appendChild(nameCell);
      
      // Designation cell
      const designationCell = document.createElement('td');
      designationCell.textContent = staff.designation || '-';
      row.appendChild(designationCell);
      
      // Gender cell
      const genderCell = document.createElement('td');
      genderCell.textContent = staff.gender || '-';
      row.appendChild(genderCell);
      
      // Email cell
      const emailCell = document.createElement('td');
      emailCell.textContent = staff.email || '-';
      row.appendChild(emailCell);
      
      // Phone cell
      const phoneCell = document.createElement('td');
      phoneCell.textContent = staff.phone || '-';
      row.appendChild(phoneCell);
      
      // Actions cell
      const actionsCell = document.createElement('td');
      
      // View button
      const viewBtn = document.createElement('button');
      viewBtn.textContent = 'View';
      viewBtn.className = 'action-button view-btn';
      viewBtn.dataset.id = staff.id;
      
      // Edit button
      const editBtn = document.createElement('button');
      editBtn.textContent = 'Edit';
      editBtn.className = 'action-button edit-btn';
      editBtn.dataset.id = staff.id;
      
      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.className = 'action-button delete-btn';
      deleteBtn.dataset.id = staff.id;
      
      actionsCell.appendChild(viewBtn);
      actionsCell.appendChild(editBtn);
      actionsCell.appendChild(deleteBtn);
      row.appendChild(actionsCell);
      
      tbody.appendChild(row);
    });
    
    table.appendChild(tbody);
    tableWrapper.appendChild(table);
    staffContainer.appendChild(tableWrapper);
    
    // Add event listeners to buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const staffId = this.dataset.id;
        viewStaffDetails(staffId);
      });
    });
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const staffId = this.dataset.id;
        editStaff(staffId);
      });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const staffId = this.dataset.id;
        deleteStaff(staffId);
      });
    });
  }
}

function handleFormSubmit(event) {
  event.preventDefault();
  const form = document.getElementById('staffForm');
  const firstName = document.getElementById('firstName').value;
  const lastName = document.getElementById('lastName').value;
  const gender = document.querySelector('input[name="gender"]:checked')?.value || '';
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const designation = document.getElementById('designation').value;
  const joinDate = document.getElementById('joinDate').value;
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  
  // Check if database is initialized
  if (!window.GymDB) {
    alert('Database not initialized. Please try again later.');
    return;
  }
  
  // Create staff object
  const staffData = {
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`,
    gender,
    email,
    phone,
    designation,
    joinDate,
    status: 'Active',
    registrationDate: new Date().toISOString()
  };
  
  // Insert into database
  const newStaff = GymDB.insert(GymDB.collections.staff, staffData);
  
  if (newStaff) {
    // Create a user account for staff login
    const userData = {
      username,
      password, // In a real app, this would be hashed
      role: 'Staff',
      staffId: newStaff.id,
      isActive: true,
      lastLogin: null
    };
    
    GymDB.insert(GymDB.collections.users, userData);
    
    // Show success message
    const successMsg = document.createElement('div');
    successMsg.style.backgroundColor = 'rgba(76, 175, 80, 0.1)';
    successMsg.style.padding = '15px';
    successMsg.style.borderRadius = '5px';
    successMsg.style.borderLeft = '4px solid #4CAF50';
    successMsg.style.marginBottom = '20px';
    successMsg.style.color = '#f5f5f5';
    successMsg.innerHTML = `
      <h3 style="margin-top:0; color: #4CAF50;">Staff Added Successfully!</h3>
      <p>${firstName} ${lastName} has been registered as a ${designation}.</p>
      <p>Login credentials have been created with username: ${username}</p>
      <p>Total staff: ${GymDB.getAll(GymDB.collections.staff).length}</p>
    `;
    
    // Reset the form
    form.reset();
    
    // Hide the form
    form.style.display = 'none';
    
    // Show the success message in the staff list container
    const staffContainer = document.getElementById('staffListContainer');
    staffContainer.innerHTML = '';
    staffContainer.appendChild(successMsg);
    
    // Refresh the staff list after a short delay
    setTimeout(function() {
      displayStaffList();
      document.getElementById('staffListContainer').style.display = 'block';
      document.getElementById('showRegistrationFormBtn').style.display = 'block';
    }, 1500);
  } else {
    alert('Error adding staff. Please try again.');
  }
}

// Function to view staff details in a modal
function viewStaffDetails(staffId) {
  const staff = GymDB.getById(GymDB.collections.staff, staffId);
  if (!staff) {
    alert('Staff member not found');
    return;
  }
  
  const detailsContent = document.getElementById('staffDetailsContent');
  detailsContent.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin-bottom: 20px;">
      <div>
        <p style="margin: 5px 0; font-weight: bold;">Name:</p>
        <p style="margin: 5px 0 15px 0;">${staff.firstName} ${staff.lastName}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Designation:</p>
        <p style="margin: 5px 0 15px 0;">${staff.designation || 'Not specified'}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Gender:</p>
        <p style="margin: 5px 0 15px 0;">${staff.gender || 'Not specified'}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Email:</p>
        <p style="margin: 5px 0 15px 0;">${staff.email || 'Not specified'}</p>
      </div>
      
      <div>
        <p style="margin: 5px 0; font-weight: bold;">Phone:</p>
        <p style="margin: 5px 0 15px 0;">${staff.phone || 'Not specified'}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Join Date:</p>
        <p style="margin: 5px 0 15px 0;">${staff.joinDate ? new Date(staff.joinDate).toLocaleDateString() : 'Not specified'}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Status:</p>
        <p style="margin: 5px 0 15px 0;">${staff.status || 'Active'}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Registration Date:</p>
        <p style="margin: 5px 0 15px 0;">${staff.registrationDate ? new Date(staff.registrationDate).toLocaleDateString() : 'Not specified'}</p>
      </div>
    </div>
  `;
  
  // Show the modal
  document.getElementById('staffDetailsModal').style.display = 'block';
}

// Function to show edit form for a staff member
function editStaff(staffId) {
  const staff = GymDB.getById(GymDB.collections.staff, staffId);
  if (!staff) {
    alert('Staff member not found');
    return;
  }
  
  // Populate form with staff data
  document.getElementById('editStaffId').value = staff.id;
  document.getElementById('editFirstName').value = staff.firstName || '';
  document.getElementById('editLastName').value = staff.lastName || '';
  
  // Set gender radio button
  if (staff.gender === 'Male') {
    document.getElementById('editMale').checked = true;
  } else if (staff.gender === 'Female') {
    document.getElementById('editFemale').checked = true;
  }
  
  document.getElementById('editEmail').value = staff.email || '';
  document.getElementById('editPhone').value = staff.phone || '';
  document.getElementById('editDesignation').value = staff.designation || '';
  
  // Format date for the date input (YYYY-MM-DD)
  if (staff.joinDate) {
    const joinDate = new Date(staff.joinDate);
    const formattedDate = joinDate.toISOString().split('T')[0];
    document.getElementById('editJoinDate').value = formattedDate;
  } else {
    document.getElementById('editJoinDate').value = '';
  }
  
  document.getElementById('editStatus').value = staff.status || 'Active';
  
  // Show the modal
  document.getElementById('editStaffModal').style.display = 'block';
}

// Function to update staff member data
function updateStaff() {
  const staffId = document.getElementById('editStaffId').value;
  const staff = GymDB.getById(GymDB.collections.staff, staffId);
  
  if (!staff) {
    alert('Staff member not found');
    return;
  }
  
  // Get form values
  const firstName = document.getElementById('editFirstName').value;
  const lastName = document.getElementById('editLastName').value;
  const gender = document.querySelector('input[name="editGender"]:checked')?.value || '';
  const email = document.getElementById('editEmail').value;
  const phone = document.getElementById('editPhone').value;
  const designation = document.getElementById('editDesignation').value;
  const joinDate = document.getElementById('editJoinDate').value;
  const status = document.getElementById('editStatus').value;
  
  // Update staff object
  const updatedStaff = {
    ...staff,
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`,
    gender,
    email,
    phone,
    designation,
    joinDate,
    status
  };
  
  // Update in database
  GymDB.update(GymDB.collections.staff, staffId, updatedStaff);
  
  // Close the modal
  closeModal('editStaffModal');
  
  // Refresh the staff list
  displayStaffList();
  
  // Show success message
  alert(`${firstName} ${lastName}'s information has been updated successfully.`);
}

// Function to delete a staff member
function deleteStaff(staffId) {
  const staff = GymDB.getById(GymDB.collections.staff, staffId);
  
  if (!staff) {
    alert('Staff member not found');
    return;
  }
  
  // Confirm deletion
  if (confirm(`Are you sure you want to delete ${staff.firstName} ${staff.lastName}?`)) {
    // Delete from database
    GymDB.delete(GymDB.collections.staff, staffId);
    
    // Refresh the staff list
    displayStaffList();
    
    // Show success message
    alert(`${staff.firstName} ${staff.lastName} has been deleted successfully.`);
  }
}

// Function to close any modal
function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}
