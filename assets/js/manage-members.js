document.addEventListener('DOMContentLoaded', function() {
  // Check if database is initialized
  if (window.GymDB) {
    // Apply wide layout CSS
    GymDB.applyWideLayoutCSS();
    displayMembersList();
    
    // Initialize the form validation and setup
    initializeMembershipForm();
    
    // Direct initialization of the today's date to ensure it's always set
    setTodayAsJoinDate();
  } else {
    console.error('Database not initialized');
    const errorMsg = document.createElement('div');
    errorMsg.style.backgroundColor = 'rgba(244, 67, 54, 0.1)';
    errorMsg.style.padding = '15px';
    errorMsg.style.borderRadius = '5px';
    errorMsg.style.borderLeft = '4px solid #F44336';
    errorMsg.style.marginBottom = '20px';
    errorMsg.innerHTML = '<h3 style="margin-top:0; color: #F44336;">Error</h3><p>Database not initialized. Please refresh the page or contact support.</p>';
    document.getElementById('memberListContainer').appendChild(errorMsg);
  }
});

// Set today's date as join date
function setTodayAsJoinDate() {
  const today = new Date().toISOString().split('T')[0];
  const joinDateInput = document.getElementById('joinDate');
  if (joinDateInput) {
    joinDateInput.value = today;
  }
}

// Initialize the membership form with validation and event handlers
function initializeMembershipForm() {
  // Set up event listeners for buttons
  document.getElementById('showRegistrationFormBtn').addEventListener('click', function() {
    document.getElementById('memberListContainer').style.display = 'none';
    document.getElementById('memberForm').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'none';
    
    // Reset the form
    document.getElementById('memberForm').reset();
    
    // Set today's date as default for join date
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('joinDate').value = today;
    
    // Clear calculated fields
    document.getElementById('expiryDate').value = '';
    document.getElementById('totalAmount').value = '';
  });
  
  document.getElementById('cancelBtn').addEventListener('click', function() {
    document.getElementById('memberForm').style.display = 'none';
    document.getElementById('memberListContainer').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'block';
  });
  
  // Remove previous event listeners if they exist (to prevent duplicates)
  const membershipTypeSelect = document.getElementById('membershipType');
  const membershipDurationSelect = document.getElementById('membershipDuration');
  const joinDateInput = document.getElementById('joinDate');
  const customEndDateInput = document.getElementById('customEndDate');
  
  // Clone and replace elements to remove old event listeners
  const newMembershipTypeSelect = membershipTypeSelect.cloneNode(true);
  const newMembershipDurationSelect = membershipDurationSelect.cloneNode(true);
  const newJoinDateInput = joinDateInput.cloneNode(true);
  const newCustomEndDateInput = customEndDateInput.cloneNode(true);
  
  membershipTypeSelect.parentNode.replaceChild(newMembershipTypeSelect, membershipTypeSelect);
  membershipDurationSelect.parentNode.replaceChild(newMembershipDurationSelect, membershipDurationSelect);
  joinDateInput.parentNode.replaceChild(newJoinDateInput, joinDateInput);
  customEndDateInput.parentNode.replaceChild(newCustomEndDateInput, customEndDateInput);
  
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
  
  // Add validation for the form submission
  const submitBtn = document.getElementById('btn2');
  const newSubmitBtn = submitBtn.cloneNode(true);
  submitBtn.parentNode.replaceChild(newSubmitBtn, submitBtn);
  
  document.getElementById('btn2').addEventListener('click', function(event) {
    // Check if membership type and duration are selected
    const membershipType = document.getElementById('membershipType').value;
    const membershipDuration = document.getElementById('membershipDuration').value;
    const totalAmount = document.getElementById('totalAmount').value;
    
    if (!membershipType) {
      alert('Please select a membership type');
      document.getElementById('membershipType').focus();
      return;
    }
    
    if (!membershipDuration) {
      alert('Please select a membership duration');
      document.getElementById('membershipDuration').focus();
      return;
    }
    
    if (!totalAmount) {
      alert('Please complete the form to calculate the total amount');
      return;
    }
    
    // If validation passes, submit the form
    handleFormSubmit(event);
  });
}

function displayMembersList() {
  const membersContainer = document.getElementById('memberListContainer');
  membersContainer.innerHTML = ''; // Clear the container
  
  // Get all members
  const members = GymDB.getAll(GymDB.collections.members);
  
  // Calculate stats
  const activeMembers = members.filter(member => member.status !== 'Inactive').length;
  let totalMonthlyRevenue = 0;
  
  members.forEach(member => {
    if (member.status !== 'Inactive') {
      switch(member.membershipType) {
        case 'Basic': 
          totalMonthlyRevenue += 1000;
          break;
        case 'Premium': 
          totalMonthlyRevenue += 2000;
          break;
        case 'VIP': 
          totalMonthlyRevenue += 3500;
          break;
      }
    }
  });
  
  // Add stats section
  const statsSection = document.createElement('div');
  statsSection.className = 'stats-section';
  
  // Total members stat
  const totalMembersStat = document.createElement('div');
  totalMembersStat.className = 'stat-card';
  totalMembersStat.innerHTML = `
    <i class="fas fa-users" style="font-size: 2rem; color: #FF8C00;"></i>
    <div class="stat-value">${members.length}</div>
    <div class="stat-label">Total Members</div>
  `;
  
  // Active members stat
  const activeMembersStat = document.createElement('div');
  activeMembersStat.className = 'stat-card';
  activeMembersStat.innerHTML = `
    <i class="fas fa-user-check" style="font-size: 2rem; color: #FF8C00;"></i>
    <div class="stat-value">${activeMembers}</div>
    <div class="stat-label">Active Members</div>
  `;
  
  // Monthly revenue stat
  const revenueStat = document.createElement('div');
  revenueStat.className = 'stat-card';
  revenueStat.innerHTML = `
    <i class="fas fa-rupee-sign" style="font-size: 2rem; color: #FF8C00;"></i>
    <div class="stat-value">₹${totalMonthlyRevenue.toLocaleString('en-IN')}</div>
    <div class="stat-label">Monthly Revenue</div>
  `;
  
  statsSection.appendChild(totalMembersStat);
  statsSection.appendChild(activeMembersStat);
  statsSection.appendChild(revenueStat);
  membersContainer.appendChild(statsSection);
  
  // Add title and stats
  const statsDiv = document.createElement('div');
  statsDiv.style.backgroundColor = 'rgba(255, 140, 0, 0.1)';
  statsDiv.style.padding = '15px';
  statsDiv.style.borderRadius = '5px';
  statsDiv.style.marginBottom = '20px';
  statsDiv.style.textAlign = 'center';
  
  const title = document.createElement('h3');
  title.textContent = 'Member List';
  title.style.color = '#FF8C00';
  title.style.marginTop = '0';
  
  const statsText = document.createElement('p');
  statsText.textContent = `${members.length} total members registered`;
  statsText.style.marginBottom = '0';
  
  statsDiv.appendChild(title);
  statsDiv.appendChild(statsText);
  membersContainer.appendChild(statsDiv);
  
  if (members.length === 0) {
    const noMembers = document.createElement('p');
    noMembers.textContent = 'No members found. Use the button below to add members.';
    noMembers.style.textAlign = 'center';
    noMembers.style.color = '#b0b0b0';
    noMembers.style.padding = '20px';
    membersContainer.appendChild(noMembers);
  } else {
    // Add member stats
    addMemberStats(membersContainer, members);
    
    // Create responsive table
    const tableWrapper = document.createElement('div');
    tableWrapper.style.overflowX = 'auto';
    
    const table = document.createElement('table');
    
    // Create table header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    
    const headers = ['Name', 'Gender', 'Email', 'Phone', 'Membership', 'Status', 'Joined', 'Expires', 'Actions'];
    
    headers.forEach(headerText => {
      const th = document.createElement('th');
      th.textContent = headerText;
      headerRow.appendChild(th);
    });
    
    thead.appendChild(headerRow);
    table.appendChild(thead);
    
    // Create table body
    const tbody = document.createElement('tbody');
    
    members.forEach(member => {
      const row = document.createElement('tr');
      
      // Name cell
      const nameCell = document.createElement('td');
      nameCell.textContent = `${member.firstName} ${member.lastName}`;
      row.appendChild(nameCell);
      
      // Gender cell
      const genderCell = document.createElement('td');
      genderCell.textContent = member.gender || '-';
      row.appendChild(genderCell);
      
      // Email cell
      const emailCell = document.createElement('td');
      emailCell.textContent = member.email;
      row.appendChild(emailCell);
      
      // Phone cell
      const phoneCell = document.createElement('td');
      phoneCell.textContent = member.phone || member.number || '-';
      row.appendChild(phoneCell);
      
      // Membership type cell
      const membershipCell = document.createElement('td');
      membershipCell.textContent = member.membershipType || '-';
      row.appendChild(membershipCell);
      
      // Status cell
      const statusCell = document.createElement('td');
      const statusSpan = document.createElement('span');
      
      // Check if membership is expired
      let isExpired = false;
      let status = member.status || 'Active';
      
      if (member.membershipExpiry) {
        const today = new Date();
        const expiryDate = new Date(member.membershipExpiry);
        
        if (today > expiryDate) {
          isExpired = true;
          status = 'Expired';
        }
      }
      
      statusSpan.textContent = status;
      statusSpan.style.padding = '4px 8px';
      statusSpan.style.borderRadius = '4px';
      statusSpan.style.fontSize = '0.8rem';
      statusSpan.style.fontWeight = '600';
      
      if (isExpired || status === 'Inactive') {
        statusSpan.style.backgroundColor = 'rgba(244, 67, 54, 0.2)';
        statusSpan.style.color = '#f44336';
      } else {
        statusSpan.style.backgroundColor = 'rgba(76, 175, 80, 0.2)';
        statusSpan.style.color = '#4caf50';
      }
      
      statusCell.appendChild(statusSpan);
      row.appendChild(statusCell);
      
      // Joined cell
      const joinedCell = document.createElement('td');
      joinedCell.textContent = member.joinDate ? new Date(member.joinDate).toLocaleDateString() : '-';
      row.appendChild(joinedCell);
      
      // Expiry cell
      const expiryCell = document.createElement('td');
      if (member.membershipExpiry) {
        const expiryDate = new Date(member.membershipExpiry);
        expiryCell.textContent = expiryDate.toLocaleDateString();
        
        // Highlight expiry date if it's within 7 days
        const today = new Date();
        const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
          expiryCell.style.color = '#FF8C00';
          expiryCell.style.fontWeight = 'bold';
        } else if (daysUntilExpiry <= 0) {
          expiryCell.style.color = '#f44336';
          expiryCell.style.fontWeight = 'bold';
        }
      } else {
        expiryCell.textContent = '-';
      }
      row.appendChild(expiryCell);
      
      // Actions cell
      const actionsCell = document.createElement('td');
      
      // View button
      const viewBtn = document.createElement('button');
      viewBtn.textContent = 'View';
      viewBtn.className = 'action-button view-btn';
      viewBtn.dataset.id = member.id;
      
      // Edit button
      const editBtn = document.createElement('button');
      editBtn.textContent = 'Edit';
      editBtn.className = 'action-button edit-btn';
      editBtn.dataset.id = member.id;
      
      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.className = 'action-button delete-btn';
      deleteBtn.dataset.id = member.id;
      
      actionsCell.appendChild(viewBtn);
      actionsCell.appendChild(editBtn);
      actionsCell.appendChild(deleteBtn);
      row.appendChild(actionsCell);
      
      tbody.appendChild(row);
    });
    
    table.appendChild(tbody);
    tableWrapper.appendChild(table);
    membersContainer.appendChild(tableWrapper);
    
    // Add event listeners to buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const memberId = this.dataset.id;
        viewMemberDetails(memberId);
      });
    });
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const memberId = this.dataset.id;
        editMember(memberId);
      });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const memberId = this.dataset.id;
        deleteMember(memberId);
      });
    });
  }
}

// Function to view member details in a modal
function viewMemberDetails(memberId) {
  const member = GymDB.getById(GymDB.collections.members, memberId);
  if (!member) {
    alert('Member not found');
    return;
  }
  
  const detailsContent = document.getElementById('memberDetailsContent');
  detailsContent.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin-bottom: 20px;">
      <div>
        <p style="margin: 5px 0; font-weight: bold;">Name:</p>
        <p style="margin: 5px 0 15px 0;">${member.firstName} ${member.lastName}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Gender:</p>
        <p style="margin: 5px 0 15px 0;">${member.gender || 'Not specified'}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Email:</p>
        <p style="margin: 5px 0 15px 0;">${member.email || 'Not specified'}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Address:</p>
        <p style="margin: 5px 0 15px 0;">${member.address || 'Not specified'}</p>
      </div>
      
      <div>
        <p style="margin: 5px 0; font-weight: bold;">Phone:</p>
        <p style="margin: 5px 0 15px 0;">${member.phone || member.number || 'Not specified'}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Membership Type:</p>
        <p style="margin: 5px 0 15px 0;">${member.membershipType || 'Not specified'}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Status:</p>
        <p style="margin: 5px 0 15px 0;">${getMemberStatus(member)}</p>
        
        <p style="margin: 5px 0; font-weight: bold;">Join Date:</p>
        <p style="margin: 5px 0 15px 0;">${member.joinDate ? new Date(member.joinDate).toLocaleDateString() : 'Not specified'}</p>
      </div>
    </div>
    
    <div style="background-color: rgba(255, 140, 0, 0.1); padding: 15px; border-radius: 5px; margin-top: 10px;">
      <h4 style="margin-top: 0; color: #FF8C00;">Membership Details</h4>
      
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px;">
        <div>
          <p style="margin: 5px 0; font-weight: bold;">Duration:</p>
          <p style="margin: 5px 0 15px 0;">${getMembershipDuration(member) || 'Not specified'}</p>
          
          <p style="margin: 5px 0; font-weight: bold;">Expiry Date:</p>
          <p style="margin: 5px 0 15px 0;">${member.membershipExpiry ? new Date(member.membershipExpiry).toLocaleDateString() : 'Not specified'}</p>
        </div>
        
        <div>
          <p style="margin: 5px 0; font-weight: bold;">Total Paid:</p>
          <p style="margin: 5px 0 15px 0;">${member.totalPaid ? '₹ ' + parseInt(member.totalPaid).toLocaleString('en-IN') : 'Not specified'}</p>
          
          <p style="margin: 5px 0; font-weight: bold;">Registration Date:</p>
          <p style="margin: 5px 0 15px 0;">${member.registrationDate ? new Date(member.registrationDate).toLocaleDateString() : 'Not specified'}</p>
        </div>
      </div>
      
      ${getRemainingDaysMessage(member)}
    </div>
  `;
  
  // Show the modal
  document.getElementById('memberDetailsModal').style.display = 'block';
}

// Helper function to get formatted member status
function getMemberStatus(member) {
  // Check if membership is expired
  let isExpired = false;
  let status = member.status || 'Active';
  
  if (member.membershipExpiry) {
    const today = new Date();
    const expiryDate = new Date(member.membershipExpiry);
    
    if (today > expiryDate) {
      isExpired = true;
      status = 'Expired';
    }
  }
  
  return status;
}

// Helper function to get membership duration in human-readable format
function getMembershipDuration(member) {
  if (!member.membershipDuration) return 'Not specified';
  
  switch(member.membershipDuration) {
    case '1month':
      return '1 Month';
    case '3months':
      return '3 Months';
    case '6months':
      return '6 Months';
    case '1year':
      return '1 Year';
    case 'custom':
      // Calculate custom duration
      if (member.joinDate && member.membershipExpiry) {
        const startDate = new Date(member.joinDate);
        const endDate = new Date(member.membershipExpiry);
        
        // Calculate months between dates
        const startMonth = startDate.getMonth() + startDate.getFullYear() * 12;
        const endMonth = endDate.getMonth() + endDate.getFullYear() * 12;
        const months = endMonth - startMonth;
        
        if (months === 1) return '1 Month (Custom)';
        return `${months} Months (Custom)`;
      }
      return 'Custom';
    default:
      return member.membershipDuration;
  }
}

// Helper function to get remaining days message
function getRemainingDaysMessage(member) {
  if (!member.membershipExpiry) return '';
  
  const today = new Date();
  const expiryDate = new Date(member.membershipExpiry);
  const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
  
  if (daysUntilExpiry > 0) {
    return `
      <div style="background-color: ${daysUntilExpiry <= 7 ? 'rgba(255, 140, 0, 0.2)' : 'rgba(76, 175, 80, 0.2)'}; 
                  padding: 10px; 
                  border-radius: 5px; 
                  margin-top: 15px; 
                  text-align: center;">
        <p style="margin: 0; 
                  font-weight: 600; 
                  color: ${daysUntilExpiry <= 7 ? '#FF8C00' : '#4caf50'};">
          ${daysUntilExpiry} days remaining until membership expires
        </p>
      </div>
    `;
  } else {
    return `
      <div style="background-color: rgba(244, 67, 54, 0.2); 
                  padding: 10px; 
                  border-radius: 5px; 
                  margin-top: 15px; 
                  text-align: center;">
        <p style="margin: 0; font-weight: 600; color: #f44336;">
          Membership expired ${Math.abs(daysUntilExpiry)} days ago
        </p>
      </div>
    `;
  }
}

// Function to show edit form for a member
function editMember(memberId) {
  const member = GymDB.getById(GymDB.collections.members, memberId);
  if (!member) {
    alert('Member not found');
    return;
  }
  
  // Populate form with member data
  document.getElementById('editMemberId').value = member.id;
  document.getElementById('editFirstName').value = member.firstName || '';
  document.getElementById('editLastName').value = member.lastName || '';
  
  // Set gender radio button
  if (member.gender === 'Male') {
    document.getElementById('editMale').checked = true;
  } else if (member.gender === 'Female') {
    document.getElementById('editFemale').checked = true;
  }
  
  document.getElementById('editEmail').value = member.email || '';
  document.getElementById('editAddress').value = member.address || '';
  document.getElementById('editPhone').value = member.phone || member.number || '';
  
  // Set membership type
  document.getElementById('editMembershipType').value = member.membershipType || '';
  
  // Format date for the date input (YYYY-MM-DD)
  if (member.joinDate) {
    const joinDate = new Date(member.joinDate);
    const formattedDate = joinDate.toISOString().split('T')[0];
    document.getElementById('editJoinDate').value = formattedDate;
  } else {
    document.getElementById('editJoinDate').value = '';
  }
  
  // Set membership expiry date if available
  if (member.membershipExpiry) {
    const expiryDate = new Date(member.membershipExpiry);
    const formattedDate = expiryDate.toISOString().split('T')[0];
    document.getElementById('editExpiryDate').value = formattedDate;
  } else {
    document.getElementById('editExpiryDate').value = '';
  }
  
  // Set membership duration if available
  document.getElementById('editMembershipDuration').value = member.membershipDuration || '';
  
  // Set total paid if available (remove currency symbol and formatting)
  if (member.totalPaid) {
    const totalPaid = parseInt(member.totalPaid);
    document.getElementById('editTotalPaid').value = totalPaid;
  } else {
    document.getElementById('editTotalPaid').value = '';
  }
  
  document.getElementById('editStatus').value = member.status || 'Active';
  
  // Show the modal
  document.getElementById('editMemberModal').style.display = 'block';
}

// Function to update member data
function updateMember() {
  const memberId = document.getElementById('editMemberId').value;
  const member = GymDB.getById(GymDB.collections.members, memberId);
  
  if (!member) {
    alert('Member not found');
    return;
  }
  
  // Get form values
  const firstName = document.getElementById('editFirstName').value;
  const lastName = document.getElementById('editLastName').value;
  const gender = document.querySelector('input[name="editGender"]:checked')?.value || '';
  const email = document.getElementById('editEmail').value;
  const address = document.getElementById('editAddress').value;
  const phone = document.getElementById('editPhone').value;
  const membershipType = document.getElementById('editMembershipType').value;
  const joinDate = document.getElementById('editJoinDate').value;
  const expiryDate = document.getElementById('editExpiryDate').value;
  const membershipDuration = document.getElementById('editMembershipDuration').value;
  const totalPaid = document.getElementById('editTotalPaid').value;
  const status = document.getElementById('editStatus').value;
  
  // Update member object
  const updatedMember = {
    ...member,
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`,
    gender,
    email,
    address,
    phone,
    membershipType,
    joinDate,
    membershipExpiry: expiryDate,
    membershipDuration,
    totalPaid: totalPaid ? totalPaid.toString() : '',
    status
  };
  
  // Update in database
  GymDB.update(GymDB.collections.members, memberId, updatedMember);
  
  // Close the modal
  closeModal('editMemberModal');
  
  // Refresh the members list
  displayMembersList();
  
  // Show success message
  alert(`${firstName} ${lastName}'s information has been updated successfully.`);
}

// Function to delete a member
function deleteMember(memberId) {
  const member = GymDB.getById(GymDB.collections.members, memberId);
  
  if (!member) {
    alert('Member not found');
    return;
  }
  
  // Confirm deletion
  if (confirm(`Are you sure you want to delete ${member.firstName} ${member.lastName}?`)) {
    // Delete from database
    GymDB.delete(GymDB.collections.members, memberId);
    
    // Refresh the members list
    displayMembersList();
    
    // Show success message
    alert(`${member.firstName} ${member.lastName} has been deleted successfully.`);
  }
}

// Function to close any modal
function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

function handleFormSubmit(event) {
  event.preventDefault();
  const form = document.getElementById('memberForm');
  const firstName = document.getElementById('firstName').value;
  const lastName = document.getElementById('lastName').value;
  const gender = document.querySelector('input[name="gender"]:checked')?.value || '';
  const email = document.getElementById('email').value;
  const address = document.getElementById('address').value;
  const phone = document.getElementById('phone').value;
  const membershipType = document.getElementById('membershipType').value;
  const joinDate = document.getElementById('joinDate').value;
  const expiryDate = document.getElementById('expiryDate').value;
  const totalAmount = document.getElementById('totalAmount').value;
  const membershipDuration = document.getElementById('membershipDuration').value;
  
  // Check if database is initialized
  if (!window.GymDB) {
    alert('Database not initialized. Please try again later.');
    return;
  }
  
  // Create member object
  const memberData = {
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`,
    gender,
    email,
    address,
    phone,
    membershipType,
    membershipDuration,
    joinDate,
    status: 'Active',
    registrationDate: new Date().toISOString(),
    lastCheckIn: null,
    membershipExpiry: expiryDate,
    totalPaid: totalAmount.replace(/[^0-9]/g, '')
  };
  
  // Insert into database
  const newMember = GymDB.insert(GymDB.collections.members, memberData);
  
  if (newMember) {
    // Show success message
    const successMsg = document.createElement('div');
    successMsg.style.backgroundColor = 'rgba(76, 175, 80, 0.1)';
    successMsg.style.padding = '15px';
    successMsg.style.borderRadius = '5px';
    successMsg.style.borderLeft = '4px solid #4CAF50';
    successMsg.style.marginBottom = '20px';
    successMsg.style.color = '#f5f5f5';
    successMsg.innerHTML = `
      <h3 style="margin-top:0; color: #4CAF50;">Member Added Successfully!</h3>
      <p>${firstName} ${lastName} has been registered with a ${membershipType} membership.</p>
      <p>Membership period: ${new Date(joinDate).toLocaleDateString()} to ${new Date(expiryDate).toLocaleDateString()}</p>
      <p>Amount paid: ${totalAmount}</p>
      <p>Total members: ${GymDB.getAll(GymDB.collections.members).length}</p>
    `;
    
    // Reset the form
    form.reset();
    
    // Hide the form
    form.style.display = 'none';
    
    // Show the success message in the members list container
    const membersContainer = document.getElementById('memberListContainer');
    membersContainer.innerHTML = '';
    membersContainer.appendChild(successMsg);
    
    // Refresh the members list after a short delay
    setTimeout(function() {
      displayMembersList();
      document.getElementById('memberListContainer').style.display = 'block';
      document.getElementById('showRegistrationFormBtn').style.display = 'block';
    }, 1500);
  } else {
    alert('Error adding member. Please try again.');
  }
}

// Function to handle duration change
function handleDurationChange() {
  console.log('Duration changed function called');
  const durationSelect = document.getElementById('membershipDuration');
  const customEndDateGroup = document.getElementById('customEndDateGroup');
  const membershipTypeSelect = document.getElementById('membershipType');
  
  // Check if membership type is selected
  if (!membershipTypeSelect.value) {
    alert('Please select a Membership Type first');
    membershipTypeSelect.focus();
    durationSelect.value = '';
    return;
  }
  
  if (durationSelect.value === 'custom') {
    customEndDateGroup.style.display = 'block';
    // Clear the expiry date when switching to custom to avoid confusion
    document.getElementById('expiryDate').value = '';
    document.getElementById('totalAmount').value = '';
  } else {
    customEndDateGroup.style.display = 'none';
    calculateExpiry();
  }
}

// Function to calculate membership expiry date
function calculateExpiry() {
  console.log('Calculate expiry called');
  
  const joinDateInput = document.getElementById('joinDate');
  const durationSelect = document.getElementById('membershipDuration');
  const expiryDateInput = document.getElementById('expiryDate');
  const membershipTypeSelect = document.getElementById('membershipType');
  const totalAmountInput = document.getElementById('totalAmount');
  
  if (!joinDateInput.value) {
    console.log('No join date, setting today');
    setTodayAsJoinDate();
  }
  
  if (!membershipTypeSelect.value) {
    console.log('Membership type not selected');
    totalAmountInput.value = '';
    expiryDateInput.value = '';
    return;
  }
  
  if (!durationSelect.value) {
    console.log('Duration not selected');
    totalAmountInput.value = '';
    expiryDateInput.value = '';
    return;
  }
  
  console.log('All fields are set, calculating...');
  console.log('Membership type:', membershipTypeSelect.value);
  console.log('Duration:', durationSelect.value);
  console.log('Join date:', joinDateInput.value);
  
  const joinDate = new Date(joinDateInput.value);
  let expiryDate = new Date(joinDate);
  let monthsToAdd = 0;
  
  // Calculate expiry date based on duration
  switch (durationSelect.value) {
    case '1month':
      monthsToAdd = 1;
      break;
    case '3months':
      monthsToAdd = 3;
      break;
    case '6months':
      monthsToAdd = 6;
      break;
    case '1year':
      monthsToAdd = 12;
      break;
    case 'custom':
      const customEndDateInput = document.getElementById('customEndDate');
      if (customEndDateInput.value) {
        expiryDate = new Date(customEndDateInput.value);
        
        // Calculate number of months between dates for price calculation
        const startMonth = joinDate.getMonth() + joinDate.getFullYear() * 12;
        const endMonth = expiryDate.getMonth() + expiryDate.getFullYear() * 12;
        monthsToAdd = endMonth - startMonth;
        
        if (monthsToAdd <= 0) {
          alert('End date must be after start date');
          customEndDateInput.value = '';
          return;
        }
      } else {
        console.log('Custom end date not set');
        return;
      }
      break;
  }
  
  console.log('Months to add:', monthsToAdd);
  
  if (durationSelect.value !== 'custom') {
    // Add months to get expiry date
    expiryDate.setMonth(expiryDate.getMonth() + monthsToAdd);
    // Subtract one day so it expires at the end of the previous day
    expiryDate.setDate(expiryDate.getDate() - 1);
  }
  
  // Format expiry date for the input
  const formattedExpiryDate = expiryDate.toISOString().split('T')[0];
  expiryDateInput.value = formattedExpiryDate;
  console.log('Setting expiry date to:', formattedExpiryDate);
  
  // Calculate total amount
  calculateTotalAmount(monthsToAdd);
}

// Function to update price for custom duration
function updatePriceForCustomDuration() {
  const joinDateInput = document.getElementById('joinDate');
  const customEndDateInput = document.getElementById('customEndDate');
  
  if (!joinDateInput.value || !customEndDateInput.value) {
    return;
  }
  
  const joinDate = new Date(joinDateInput.value);
  const endDate = new Date(customEndDateInput.value);
  
  // Calculate months between dates
  const startMonth = joinDate.getMonth() + joinDate.getFullYear() * 12;
  const endMonth = endDate.getMonth() + endDate.getFullYear() * 12;
  const monthsDiff = endMonth - startMonth;
  
  if (monthsDiff <= 0) {
    alert('End date must be after start date');
    customEndDateInput.value = '';
    return;
  }
  
  // Set expiry date
  const expiryDateInput = document.getElementById('expiryDate');
  expiryDateInput.value = customEndDateInput.value;
  
  // Calculate total amount
  calculateTotalAmount(monthsDiff);
}

// Function to calculate total amount based on membership type and duration
function calculateTotalAmount(months) {
  console.log('Calculate total amount called with months:', months);
  
  const membershipTypeSelect = document.getElementById('membershipType');
  const totalAmountInput = document.getElementById('totalAmount');
  
  if (!membershipTypeSelect.value || !months) {
    console.log('Missing required values for calculation');
    totalAmountInput.value = '';
    return;
  }
  
  let monthlyRate = 0;
  
  // Get monthly rate based on membership type
  switch (membershipTypeSelect.value) {
    case 'Basic':
      monthlyRate = 1000;
      break;
    case 'Premium':
      monthlyRate = 2000;
      break;
    case 'VIP':
      monthlyRate = 3500;
      break;
    default:
      console.log('Unknown membership type:', membershipTypeSelect.value);
      return;
  }
  
  console.log('Monthly rate:', monthlyRate);
  
  // Calculate total amount with discounts for longer durations
  let totalAmount = monthlyRate * months;
  console.log('Initial amount:', totalAmount);
  
  // Apply discount for 3+ months
  if (months >= 3 && months < 6) {
    totalAmount *= 0.95; // 5% discount
    console.log('Applied 5% discount');
  } 
  // Apply discount for 6+ months
  else if (months >= 6 && months < 12) {
    totalAmount *= 0.9; // 10% discount
    console.log('Applied 10% discount');
  } 
  // Apply discount for 1+ year
  else if (months >= 12) {
    totalAmount *= 0.85; // 15% discount
    console.log('Applied 15% discount');
  }
  
  console.log('Final amount after discounts:', totalAmount);
  
  // Format total amount
  totalAmountInput.value = '₹ ' + Math.round(totalAmount).toLocaleString('en-IN');
  console.log('Set total amount input to:', totalAmountInput.value);
}

// Function to add member statistics cards to the container
function addMemberStats(container, members) {
  const statsSection = document.createElement('div');
  statsSection.className = 'stats-section';
  
  // Calculate statistics
  const totalMembers = members.length;
  
  let activeMembers = 0;
  let expiredMembers = 0;
  let expiringMembers = 0; // Members expiring in next 7 days
  let totalRevenue = 0;
  let monthlyRevenue = 0;
  
  const today = new Date();
  
  members.forEach(member => {
    // Check if membership is expired
    if (member.membershipExpiry) {
      const expiryDate = new Date(member.membershipExpiry);
      const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry > 0) {
        activeMembers++;
        
        // Check if expiring soon (within next 7 days)
        if (daysUntilExpiry <= 7) {
          expiringMembers++;
        }
      } else {
        expiredMembers++;
      }
    } else {
      activeMembers++; // Count as active if no expiry date set
    }
    
    // Calculate revenue
    if (member.totalPaid) {
      const paid = parseInt(member.totalPaid);
      if (!isNaN(paid)) {
        totalRevenue += paid;
        
        // Estimate monthly revenue (assuming membership total was for current period)
        if (member.membershipDuration) {
          let months = 1;
          
          switch (member.membershipDuration) {
            case '1month':
              months = 1;
              break;
            case '3months':
              months = 3;
              break;
            case '6months':
              months = 6;
              break;
            case '1year':
              months = 12;
              break;
            case 'custom':
              // For custom duration, try to calculate months
              if (member.joinDate && member.membershipExpiry) {
                const startDate = new Date(member.joinDate);
                const endDate = new Date(member.membershipExpiry);
                
                // Calculate months between dates
                const startMonth = startDate.getMonth() + startDate.getFullYear() * 12;
                const endMonth = endDate.getMonth() + endDate.getFullYear() * 12;
                months = endMonth - startMonth;
                
                if (months <= 0) months = 1; // Safeguard
              }
              break;
          }
          
          monthlyRevenue += paid / months;
        }
      }
    }
  });
  
  // Round monthly revenue
  monthlyRevenue = Math.round(monthlyRevenue);
  
  // Create stats cards
  const totalMembersCard = createStatCard('fas fa-users', totalMembers, 'Total Members');
  const activeMembersCard = createStatCard('fas fa-user-check', activeMembers, 'Active Members');
  const expiredMembersCard = createStatCard('fas fa-user-clock', expiredMembers, 'Expired Memberships');
  const expiringMembersCard = createStatCard('fas fa-exclamation-triangle', expiringMembers, 'Expiring Soon');
  const totalRevenueCard = createStatCard('fas fa-rupee-sign', '₹' + totalRevenue.toLocaleString('en-IN'), 'Total Revenue');
  const monthlyRevenueCard = createStatCard('fas fa-chart-line', '₹' + monthlyRevenue.toLocaleString('en-IN'), 'Monthly Revenue');
  
  // Append all cards to the stats section
  statsSection.appendChild(totalMembersCard);
  statsSection.appendChild(activeMembersCard);
  statsSection.appendChild(expiredMembersCard);
  statsSection.appendChild(expiringMembersCard);
  statsSection.appendChild(totalRevenueCard);
  statsSection.appendChild(monthlyRevenueCard);
  
  // Append stats section to container
  container.appendChild(statsSection);
}

// Helper function to create a stat card
function createStatCard(iconClass, value, label) {
  const card = document.createElement('div');
  card.className = 'stat-card';
  
  card.innerHTML = `
    <i class="${iconClass}" style="font-size: 2rem; color: #FF8C00;"></i>
    <div class="stat-value">${value}</div>
    <div class="stat-label">${label}</div>
  `;
  
  return card;
}
