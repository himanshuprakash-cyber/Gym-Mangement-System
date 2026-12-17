document.addEventListener('DOMContentLoaded', function() {
  // Check if database is initialized
  if (window.GymDB) {
    // Apply wide layout CSS
    GymDB.applyWideLayoutCSS();
    displayEquipmentList();
  } else {
    console.error('Database not initialized');
    const errorMsg = document.createElement('div');
    errorMsg.style.backgroundColor = 'rgba(244, 67, 54, 0.1)';
    errorMsg.style.padding = '15px';
    errorMsg.style.borderRadius = '5px';
    errorMsg.style.borderLeft = '4px solid #F44336';
    errorMsg.style.marginBottom = '20px';
    errorMsg.innerHTML = '<h3 style="margin-top:0; color: #F44336;">Error</h3><p>Database not initialized. Please refresh the page or contact support.</p>';
    document.getElementById('equipmentListContainer').appendChild(errorMsg);
  }
  
  // Set up event listeners for buttons
  document.getElementById('showRegistrationFormBtn').addEventListener('click', function() {
    document.getElementById('equipmentListContainer').style.display = 'none';
    document.getElementById('equipmentForm').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'none';
  });
  
  document.getElementById('cancelBtn').addEventListener('click', function() {
    document.getElementById('equipmentForm').style.display = 'none';
    document.getElementById('equipmentListContainer').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'block';
    document.getElementById('equipmentForm').reset();
  });
  
  // Add event listeners for action buttons
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('view-btn')) {
      alert('View equipment details: ' + e.target.dataset.id);
    } else if (e.target.classList.contains('edit-btn')) {
      alert('Edit equipment: ' + e.target.dataset.id);
    } else if (e.target.classList.contains('delete-btn')) {
      if (confirm('Are you sure you want to delete this equipment?')) {
        const equipmentId = e.target.dataset.id;
        GymDB.delete(GymDB.collections.equipment, equipmentId);
        displayEquipmentList();
      }
    }
  });
});

// Function to show messages
function showMessage(message, type) {
  alert(message);
}

// Function to toggle form visibility
function toggleFormVisibility(show) {
  if (show) {
    document.getElementById('equipmentListContainer').style.display = 'none';
    document.getElementById('equipmentForm').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'none';
  } else {
    document.getElementById('equipmentForm').style.display = 'none';
    document.getElementById('equipmentListContainer').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'block';
  }
}

function displayEquipmentList() {
  const equipmentContainer = document.getElementById('equipmentListContainer');
  equipmentContainer.innerHTML = ''; // Clear the container
  
  // Get all equipment
  const equipmentItems = GymDB.getAll(GymDB.collections.equipment);
  
  // Add title and stats
  const statsDiv = document.createElement('div');
  statsDiv.style.backgroundColor = 'rgba(255, 140, 0, 0.1)';
  statsDiv.style.padding = '15px';
  statsDiv.style.borderRadius = '5px';
  statsDiv.style.marginBottom = '20px';
  statsDiv.style.textAlign = 'center';
  
  const title = document.createElement('h3');
  title.textContent = 'Equipment Inventory';
  title.style.color = '#FF8C00';
  title.style.marginTop = '0';
  
  let totalInventoryValue = 0;
  equipmentItems.forEach(equipment => {
    totalInventoryValue += equipment.totalValue;
  });
  
  const statsText = document.createElement('p');
  // Format total value in INR
  statsText.innerHTML = `<strong>${equipmentItems.length}</strong> equipment types | Total value: <strong>${GymDB.currency.format(totalInventoryValue)}</strong>`;
  statsText.style.marginBottom = '0';
  
  statsDiv.appendChild(title);
  statsDiv.appendChild(statsText);
  equipmentContainer.appendChild(statsDiv);
  
  if (equipmentItems.length === 0) {
    const noEquipment = document.createElement('p');
    noEquipment.textContent = 'No equipment found. Use the button below to add equipment.';
    noEquipment.style.textAlign = 'center';
    noEquipment.style.color = '#b0b0b0';
    noEquipment.style.padding = '20px';
    equipmentContainer.appendChild(noEquipment);
  } else {
    // Create equipment table
    const tableContainer = document.createElement('div');
    tableContainer.style.overflow = 'auto';
    tableContainer.style.maxHeight = '600px'; // Increased height for wide layout
    tableContainer.style.marginBottom = '20px';
    
    const table = document.createElement('table');
    table.className = 'data-table';
    
    // Create header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    
    // Responsive headers - on small screens we might hide some columns
    const headers = ['Name', 'Type', 'Quantity', 'Price', 'Total Value', 'Condition', 'Actions'];
    headers.forEach(header => {
      const th = document.createElement('th');
      th.textContent = header;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);
    
    // Create table body
    const tbody = document.createElement('tbody');
    equipmentItems.forEach(equipment => {
      const row = document.createElement('tr');
      
      // Create cells
      [
        equipment.name,
        equipment.type,
        equipment.quantity,
        GymDB.currency.format(equipment.price),
        GymDB.currency.format(equipment.totalValue),
        equipment.condition
      ].forEach(value => {
        const td = document.createElement('td');
        td.textContent = value || '-';
        row.appendChild(td);
      });
      
      // Add action buttons
      const actionCell = document.createElement('td');
      actionCell.style.whiteSpace = 'nowrap'; // Keep buttons on one line
      
      const viewBtn = document.createElement('button');
      viewBtn.textContent = 'View';
      viewBtn.className = 'view-btn';
      viewBtn.dataset.id = equipment.id;
      viewBtn.style.marginRight = '5px';
      viewBtn.style.backgroundColor = '#444';
      viewBtn.style.color = '#fff';
      viewBtn.style.border = 'none';
      viewBtn.style.padding = '8px 12px';
      viewBtn.style.borderRadius = '3px';
      viewBtn.style.cursor = 'pointer';
      viewBtn.style.width = 'auto';
      viewBtn.style.display = 'inline-block';
      viewBtn.style.fontSize = '0.9rem';
      
      const editBtn = document.createElement('button');
      editBtn.textContent = 'Edit';
      editBtn.className = 'edit-btn';
      editBtn.dataset.id = equipment.id;
      editBtn.style.marginRight = '5px';
      editBtn.style.backgroundColor = '#FF8C00';
      editBtn.style.color = '#fff';
      editBtn.style.border = 'none';
      editBtn.style.padding = '8px 12px';
      editBtn.style.borderRadius = '3px';
      editBtn.style.cursor = 'pointer';
      editBtn.style.width = 'auto';
      editBtn.style.display = 'inline-block';
      editBtn.style.fontSize = '0.9rem';
      
      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.className = 'delete-btn';
      deleteBtn.dataset.id = equipment.id;
      deleteBtn.style.backgroundColor = '#F44336';
      deleteBtn.style.color = '#fff';
      deleteBtn.style.border = 'none';
      deleteBtn.style.padding = '8px 12px';
      deleteBtn.style.borderRadius = '3px';
      deleteBtn.style.cursor = 'pointer';
      deleteBtn.style.width = 'auto';
      deleteBtn.style.display = 'inline-block';
      deleteBtn.style.fontSize = '0.9rem';
      
      actionCell.appendChild(viewBtn);
      actionCell.appendChild(editBtn);
      actionCell.appendChild(deleteBtn);
      row.appendChild(actionCell);
      
      tbody.appendChild(row);
    });
    
    // Add total row
    const totalRow = document.createElement('tr');
    const totalCell = document.createElement('td');
    totalCell.colSpan = 4;
    totalCell.style.textAlign = 'right';
    totalCell.style.fontWeight = 'bold';
    totalCell.textContent = 'Total Inventory Value:';
    
    const valueCell = document.createElement('td');
    valueCell.style.fontWeight = 'bold';
    valueCell.style.color = '#FF8C00';
    valueCell.textContent = GymDB.currency.format(totalInventoryValue);
    
    const emptyCell1 = document.createElement('td');
    const emptyCell2 = document.createElement('td');
    
    totalRow.appendChild(totalCell);
    totalRow.appendChild(valueCell);
    totalRow.appendChild(emptyCell1);
    totalRow.appendChild(emptyCell2);
    tbody.appendChild(totalRow);
    
    table.appendChild(tbody);
    tableContainer.appendChild(table);
    equipmentContainer.appendChild(tableContainer);
  }
}

function handleFormSubmit(event) {
  event.preventDefault();
  const form = document.getElementById('equipmentForm');
  const name = document.getElementById('name').value;
  const type = document.getElementById('type').value;
  const quantity = parseInt(document.getElementById('quantity').value, 10);
  const price = parseFloat(document.getElementById('price').value);
  const condition = document.getElementById('condition').value;
  
  // Check if database is initialized
  if (!window.GymDB) {
    alert('Database not initialized. Please try again later.');
    return;
  }
  
  // Calculate total value
  const totalValue = quantity * price;
  
  // Create equipment object
  const equipmentData = {
    name,
    type,
    quantity,
    price,
    condition,
    totalValue,
    status: 'Active',
    lastMaintenance: null,
    nextMaintenance: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString() // 90 days from now
  };
  
  // Insert into database
  GymDB.insert(GymDB.collections.equipment, equipmentData);
  
  // Reset form
  form.reset();
  
  // Hide the form and show the equipment list
  toggleFormVisibility(false);
  
  // Reload equipment list
  displayEquipmentList();
  
  // Show success message
  alert('Equipment added successfully!');
}

// Format the price for display in Indian Rupees
function formatPriceINR(price) {
  return '₹ ' + parseFloat(price).toLocaleString('en-IN');
}

// Display equipment details
function displayEquipmentDetails(equipment) {
  const detailsContainer = document.getElementById('equipmentDetails');
  detailsContainer.innerHTML = `
    <h3>${equipment.name}</h3>
    <p><strong>Type:</strong> ${equipment.type}</p>
    <p><strong>Quantity:</strong> ${equipment.quantity}</p>
    <p><strong>Condition:</strong> ${equipment.condition}</p>
    <p><strong>Price per Unit:</strong> ${formatPriceINR(equipment.price)}</p>
    <p><strong>Total Value:</strong> ${formatPriceINR(equipment.price * equipment.quantity)}</p>
    <p><strong>Purchase Date:</strong> ${formatDate(equipment.purchaseDate)}</p>
    <p><strong>Last Maintenance:</strong> ${equipment.lastMaintenance ? formatDate(equipment.lastMaintenance) : 'Not yet maintained'}</p>
  `;
}

// Create rows for equipment list
function createEquipmentRow(equipment) {
  const tableRow = document.createElement('tr');
  
  tableRow.innerHTML = `
    <td>${equipment.name}</td>
    <td>${equipment.type}</td>
    <td>${equipment.quantity}</td>
    <td>${equipment.condition}</td>
    <td>${formatPriceINR(equipment.price)}</td>
    <td>
      <button class="view-btn" data-id="${equipment.id}">View</button>
      <button class="edit-btn" data-id="${equipment.id}">Edit</button>
      <button class="delete-btn" data-id="${equipment.id}">Delete</button>
    </td>
  `;
  
  return tableRow;
}

// Add new equipment
function addNewEquipment(e) {
  e.preventDefault();
  
  // Get form values
  const name = document.getElementById('equipmentName').value;
  const type = document.getElementById('equipmentType').value;
  const quantity = parseInt(document.getElementById('quantity').value);
  const condition = document.getElementById('condition').value;
  const price = parseFloat(document.getElementById('price').value);
  const purchaseDate = document.getElementById('purchaseDate').value;
  
  // Validate form
  if (!name || !type || isNaN(quantity) || !condition || isNaN(price) || !purchaseDate) {
    alert('Please fill in all fields with valid values');
    return;
  }
  
  // Create equipment object
  const newEquipment = {
    name,
    type,
    quantity,
    condition,
    price,
    purchaseDate,
    lastMaintenance: null,
    priceFormatted: GymDB.currency.format(price),
    totalValueFormatted: GymDB.currency.format(price * quantity)
  };
  
  // Insert into database
  GymDB.insert(GymDB.collections.equipment, newEquipment);
  
  // Reset form
  document.getElementById('equipmentForm').reset();
  
  // Hide the form and show the equipment list
  toggleFormVisibility(false);
  
  // Reload equipment list
  loadEquipmentList();
  
  // Show success message
  showMessage('Equipment added successfully', 'success');
}
