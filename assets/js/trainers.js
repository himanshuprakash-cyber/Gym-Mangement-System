// Display all trainers when the page loads
document.addEventListener('DOMContentLoaded', function() {
  // Check if database is initialized
  if (window.GymDB) {
    // Apply wide layout CSS
    GymDB.applyWideLayoutCSS();
    displayTrainersList();
  } else {
    console.error('Database not initialized');
    const errorMsg = document.createElement('div');
    errorMsg.style.backgroundColor = 'rgba(244, 67, 54, 0.1)';
    errorMsg.style.padding = '15px';
    errorMsg.style.borderRadius = '5px';
    errorMsg.style.borderLeft = '4px solid #F44336';
    errorMsg.style.marginBottom = '20px';
    errorMsg.innerHTML = '<h3 style="margin-top:0; color: #F44336;">Error</h3><p>Database not initialized. Please refresh the page or contact support.</p>';
    document.getElementById('trainersListContainer').appendChild(errorMsg);
  }
  
  // Set up event listeners for buttons
  document.getElementById('showRegistrationFormBtn').addEventListener('click', function() {
    document.getElementById('trainersListContainer').style.display = 'none';
    document.getElementById('trainersForm').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'none';
  });
  
  document.getElementById('cancelBtn').addEventListener('click', function() {
    document.getElementById('trainersForm').style.display = 'none';
    document.getElementById('trainersListContainer').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'block';
    document.getElementById('trainersForm').reset();
  });
});

function displayTrainersList() {
  const trainersContainer = document.getElementById('trainersListContainer');
  trainersContainer.innerHTML = ''; // Clear the container
  
  // Get all trainers
  const trainers = GymDB.getAll(GymDB.collections.trainers);
  
  // Add title and stats
  const statsDiv = document.createElement('div');
  statsDiv.style.backgroundColor = 'rgba(255, 140, 0, 0.1)';
  statsDiv.style.padding = '15px';
  statsDiv.style.borderRadius = '5px';
  statsDiv.style.marginBottom = '20px';
  statsDiv.style.textAlign = 'center';
  
  const title = document.createElement('h3');
  title.textContent = 'Trainers Directory';
  title.style.color = '#FF8C00';
  title.style.marginTop = '0';
  
  // Get all unique specializations
  const specializations = [...new Set(trainers.map(trainer => trainer.specialization))];
  
  const statsText = document.createElement('p');
  statsText.innerHTML = `<strong>${trainers.length}</strong> total trainers | <strong>${specializations.length}</strong> specializations`;
  statsText.style.marginBottom = '0';
  
  statsDiv.appendChild(title);
  statsDiv.appendChild(statsText);
  trainersContainer.appendChild(statsDiv);
  
  if (trainers.length === 0) {
    const noTrainers = document.createElement('p');
    noTrainers.textContent = 'No trainers found. Use the button below to add trainers.';
    noTrainers.style.textAlign = 'center';
    noTrainers.style.color = '#b0b0b0';
    noTrainers.style.padding = '20px';
    trainersContainer.appendChild(noTrainers);
  } else {
    // Create trainers grid
    const trainersGrid = document.createElement('div');
    trainersGrid.className = 'trainers-grid';
    
    trainers.forEach(trainer => {
      const trainerCard = document.createElement('div');
      trainerCard.className = 'trainer-card';
      
      // Get initials for avatar
      const initials = `${trainer.firstName.charAt(0)}${trainer.lastName.charAt(0)}`;
      
      trainerCard.innerHTML = `
        <div class="trainer-avatar">${initials}</div>
        <div class="trainer-info">
          <h3 class="trainer-name">${trainer.firstName} ${trainer.lastName}</h3>
          <span class="trainer-specialization">${trainer.specialization}</span>
          <div class="trainer-details">
            <p><i class="fas fa-trophy"></i> ${trainer.experience} years experience</p>
            <p><i class="fas fa-venus-mars"></i> ${trainer.gender}</p>
            <p><i class="fas fa-phone"></i> ${trainer.phone}</p>
            <p><i class="fas fa-envelope"></i> ${trainer.email}</p>
          </div>
          <div style="margin-top: 1.5rem;">
            <button class="view-btn" data-id="${trainer.id}" style="background-color: #444; color: #fff; border: none; padding: 8px 15px; border-radius: 3px; cursor: pointer; margin-right: 5px;">View</button>
            <button class="edit-btn" data-id="${trainer.id}" style="background-color: #FF8C00; color: #fff; border: none; padding: 8px 15px; border-radius: 3px; cursor: pointer; margin-right: 5px;">Edit</button>
            <button class="delete-btn" data-id="${trainer.id}" style="background-color: #F44336; color: #fff; border: none; padding: 8px 15px; border-radius: 3px; cursor: pointer;">Delete</button>
          </div>
        </div>
      `;
      
      trainersGrid.appendChild(trainerCard);
    });
    
    trainersContainer.appendChild(trainersGrid);
    
    // Add event listeners for buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const trainerId = this.dataset.id;
        const trainer = GymDB.getById(GymDB.collections.trainers, trainerId);
        if (trainer) {
          displayTrainerDetails(trainer);
        }
      });
    });
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const trainerId = this.dataset.id;
        const trainer = GymDB.getById(GymDB.collections.trainers, trainerId);
        if (trainer) {
          showEditTrainerForm(trainer);
        }
      });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const trainerId = this.dataset.id;
        const trainer = GymDB.getById(GymDB.collections.trainers, trainerId);
        if (trainer && confirm(`Are you sure you want to delete ${trainer.firstName} ${trainer.lastName}?`)) {
          GymDB.delete(GymDB.collections.trainers, trainerId);
          displayTrainersList();
        }
      });
    });
  }
}

function handleFormSubmit(event) {
  event.preventDefault();
  const form = document.getElementById('trainersForm');
  const firstName = document.getElementById('firstName').value;
  const lastName = document.getElementById('lastName').value;
  const gender = document.querySelector('input[name="Gender"]:checked')?.value || '';
  const specialization = document.getElementById('specialization').value;
  const experience = parseInt(document.getElementById('experience').value, 10);
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  
  // Check if database is initialized
  if (!window.GymDB) {
    alert('Database not initialized. Please try again later.');
    return;
  }
  
  // Create trainer object
  const trainerData = {
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`,
    gender,
    specialization,
    experience,
    email,
    phone,
    status: 'Active',
    hireDate: new Date().toISOString(),
    clients: [],
    schedule: []
  };
  
  // Insert into database
  const newTrainer = GymDB.insert(GymDB.collections.trainers, trainerData);
  
  if (newTrainer) {
    // Show success message
    const successMsg = document.createElement('div');
    successMsg.style.backgroundColor = 'rgba(255, 140, 0, 0.1)';
    successMsg.style.padding = '15px';
    successMsg.style.borderRadius = '5px';
    successMsg.style.borderLeft = '4px solid #FF8C00';
    successMsg.style.marginBottom = '20px';
    successMsg.style.color = '#f5f5f5';
    successMsg.innerHTML = `
      <h3 style="margin-top:0; color: #FF8C00;">Trainer Added Successfully!</h3>
      <p>${firstName} ${lastName} has been registered as a ${specialization} trainer.</p>
      <p>Total trainers: ${GymDB.getAll(GymDB.collections.trainers).length}</p>
    `;
    
    // Reset the form
    form.reset();
    
    // Hide the form
    form.style.display = 'none';
    
    // Show the success message in the trainers list container
    const trainersContainer = document.getElementById('trainersListContainer');
    trainersContainer.innerHTML = '';
    trainersContainer.appendChild(successMsg);
    
    // Refresh the trainers list after a short delay
    setTimeout(function() {
      displayTrainersList();
      document.getElementById('trainersListContainer').style.display = 'block';
      document.getElementById('showRegistrationFormBtn').style.display = 'block';
    }, 1500);
  } else {
    alert('Error adding trainer. Please try again.');
  }
}

// Function to display trainer details
function displayTrainerDetails(trainer) {
  alert(`Viewing details for ${trainer.firstName} ${trainer.lastName}`);
  // In a real implementation, this would show a modal with detailed information
}

// Function to show edit form for a trainer
function showEditTrainerForm(trainer) {
  alert(`Editing ${trainer.firstName} ${trainer.lastName}`);
  // In a real implementation, this would populate the form with trainer data
}

function displayAllTrainers(container, elementToReplace, formElement) {
  // This function is kept for backward compatibility but is no longer needed
  displayTrainersList();
}

// Format currency in INR
function formatCurrencyINR(amount) {
  return '₹ ' + parseFloat(amount).toLocaleString('en-IN');
}

// Function to create a trainer card
function createTrainerCard(trainer) {
  const card = document.createElement('div');
  card.className = 'trainer-card';
  
  // Format salary and session rate in INR
  const formattedSalary = trainer.salary ? formatCurrencyINR(trainer.salary) : '₹ 0';
  const formattedSessionRate = trainer.sessionRate ? formatCurrencyINR(trainer.sessionRate) : '₹ 0';
  
  card.innerHTML = `
    <div class="trainer-image">
      <i class="fas fa-user-circle"></i>
    </div>
    <div class="trainer-info">
      <h3>${trainer.fullName}</h3>
      <p class="specialization">${trainer.specialization}</p>
      <div class="trainer-details">
        <p><i class="fas fa-envelope"></i> ${trainer.email}</p>
        <p><i class="fas fa-phone"></i> ${trainer.phone}</p>
        <p><i class="fas fa-rupee-sign"></i> ${formattedSessionRate} per session</p>
        <p><i class="fas fa-certificate"></i> ${trainer.experience} years experience</p>
      </div>
      <div class="trainer-actions">
        <button class="view-btn" data-id="${trainer.id}">View Profile</button>
        <button class="edit-btn" data-id="${trainer.id}">Edit</button>
        <button class="delete-btn" data-id="${trainer.id}">Delete</button>
      </div>
    </div>
  `;
  
  return card;
}

// Function to show trainer details
function showTrainerDetails(trainer) {
  const detailsContainer = document.getElementById('trainerDetails');
  
  // Format salary and session rate in INR
  const formattedSalary = trainer.salary ? formatCurrencyINR(trainer.salary) : '₹ 0';
  const formattedSessionRate = trainer.sessionRate ? formatCurrencyINR(trainer.sessionRate) : '₹ 0';
  
  detailsContainer.innerHTML = `
    <div class="trainer-header">
      <div class="trainer-avatar">
        <i class="fas fa-user-circle"></i>
      </div>
      <div class="trainer-header-info">
        <h2>${trainer.fullName}</h2>
        <p class="trainer-title">${trainer.specialization} Specialist</p>
      </div>
    </div>
    
    <div class="details-section">
      <h3>Contact Information</h3>
      <div class="detail-item">
        <span class="detail-label">Email:</span>
        <span class="detail-value">${trainer.email}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Phone:</span>
        <span class="detail-value">${trainer.phone}</span>
      </div>
    </div>
    
    <div class="details-section">
      <h3>Professional Details</h3>
      <div class="detail-item">
        <span class="detail-label">Specialization:</span>
        <span class="detail-value">${trainer.specialization}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Experience:</span>
        <span class="detail-value">${trainer.experience} years</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Certifications:</span>
        <span class="detail-value">${trainer.certifications || 'Not specified'}</span>
      </div>
    </div>
    
    <div class="details-section">
      <h3>Financial Details</h3>
      <div class="detail-item">
        <span class="detail-label">Monthly Salary:</span>
        <span class="detail-value">${formattedSalary}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Session Rate:</span>
        <span class="detail-value">${formattedSessionRate} per session</span>
      </div>
    </div>
    
    <div class="details-section">
      <h3>Employment Information</h3>
      <div class="detail-item">
        <span class="detail-label">Hire Date:</span>
        <span class="detail-value">${formatDate(trainer.hireDate)}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Status:</span>
        <span class="detail-value status-indicator ${trainer.status === 'Active' ? 'active' : 'inactive'}">${trainer.status || 'Active'}</span>
      </div>
    </div>
    
    <div class="modal-actions">
      <button class="edit-trainer-btn" data-id="${trainer.id}">Edit Profile</button>
      <button class="close-details-btn">Close</button>
    </div>
  `;
  
  // Show modal
  document.getElementById('trainerDetailsModal').style.display = 'flex';
  
  // Add event listeners
  document.querySelector('.close-details-btn').addEventListener('click', function() {
    document.getElementById('trainerDetailsModal').style.display = 'none';
  });
  
  document.querySelector('.edit-trainer-btn').addEventListener('click', function() {
    document.getElementById('trainerDetailsModal').style.display = 'none';
    showEditTrainerForm(trainer);
  });
}

// Function to handle form submission
function handleFormSubmit(e) {
  e.preventDefault();
  
  // Get form values
  const firstName = document.getElementById('firstName').value.trim();
  const lastName = document.getElementById('lastName').value.trim();
  const gender = document.getElementById('gender').value;
  const specialization = document.getElementById('specialization').value;
  const experience = parseInt(document.getElementById('experience').value);
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const certifications = document.getElementById('certifications').value.trim();
  const salary = parseFloat(document.getElementById('salary').value);
  const sessionRate = parseFloat(document.getElementById('sessionRate').value);
  const hireDate = document.getElementById('hireDate').value;
  const status = document.getElementById('status').value;
  
  // Basic validation
  if (!firstName || !lastName || !specialization || !email || !phone || isNaN(experience)) {
    alert('Please fill all required fields with valid values');
    return;
  }
  
  // Create trainer object
  const fullName = `${firstName} ${lastName}`;
  
  const trainerData = {
    firstName,
    lastName,
    fullName,
    gender,
    specialization,
    experience,
    email,
    phone,
    certifications,
    salary,
    sessionRate,
    hireDate,
    status,
    salaryFormatted: formatCurrencyINR(salary),
    sessionRateFormatted: formatCurrencyINR(sessionRate)
  };
  
  // Check if editing or adding new
  const trainerId = document.getElementById('trainerId').value;
  
  if (trainerId) {
    // Update existing trainer
    GymDB.update(GymDB.collections.trainers, trainerId, trainerData);
    showMessage(`${fullName}'s information has been updated.`, 'success');
  } else {
    // Add new trainer
    GymDB.insert(GymDB.collections.trainers, trainerData);
    showMessage(`${fullName} has been added as a new trainer.`, 'success');
  }
  
  // Reset form and refresh list
  document.getElementById('trainerForm').reset();
  document.getElementById('trainerId').value = '';
  showTrainerList();
  loadTrainers();
}

// Function to update rates based on specialization and experience
function updateRatesBySpecialization() {
  const specialization = document.getElementById('specialization').value;
  const experience = parseInt(document.getElementById('experience').value) || 0;
  const salaryInput = document.getElementById('salary');
  const sessionRateInput = document.getElementById('sessionRate');
  
  // Base salary in INR
  let baseSalary = 30000;
  let baseSessionRate = 500;
  
  // Adjust rates based on specialization
  switch(specialization) {
    case 'Yoga':
      baseSalary = 35000;
      baseSessionRate = 600;
      break;
    case 'Strength Training':
      baseSalary = 40000;
      baseSessionRate = 700;
      break;
    case 'CrossFit':
      baseSalary = 45000;
      baseSessionRate = 800;
      break;
    case 'Pilates':
      baseSalary = 38000;
      baseSessionRate = 650;
      break;
    case 'Cardio Training':
      baseSalary = 36000;
      baseSessionRate = 600;
      break;
    case 'HIIT':
      baseSalary = 42000;
      baseSessionRate = 750;
      break;
    case 'Weight Loss':
      baseSalary = 40000;
      baseSessionRate = 700;
      break;
    case 'Nutrition':
      baseSalary = 45000;
      baseSessionRate = 800;
      break;
  }
  
  // Adjust rates based on experience (5% increase per year of experience)
  const experienceMultiplier = 1 + (experience * 0.05);
  
  // Calculate final rates
  const finalSalary = Math.round(baseSalary * experienceMultiplier);
  const finalSessionRate = Math.round(baseSessionRate * experienceMultiplier);
  
  // Update inputs
  salaryInput.value = finalSalary;
  sessionRateInput.value = finalSessionRate;
}
