document.addEventListener('DOMContentLoaded', function() {
  // Check if database is initialized
  if (!window.GymDB) {
    showNotification('Database not initialized. Please check if database.js is loaded correctly.', 'error');
    return;
  }

  // Selected collection
  let selectedCollection = GymDB.collections.members;

  // Elements
  const statsContainer = document.getElementById('stats-container');
  const collectionTabs = document.getElementById('collection-tabs');
  const tableContainer = document.getElementById('table-container');
  const exportArea = document.getElementById('exportArea');
  const notification = document.getElementById('notification');
  
  // Buttons
  const refreshBtn = document.getElementById('refreshBtn');
  const exportBtn = document.getElementById('exportBtn');
  const resetBtn = document.getElementById('resetBtn');
  const copyBtn = document.getElementById('copyBtn');
  
  // Initialize UI
  updateStats();
  createCollectionTabs();
  displayItems(selectedCollection);
  
  // Add event listeners
  refreshBtn.addEventListener('click', updateStats);
  exportBtn.addEventListener('click', exportDatabase);
  resetBtn.addEventListener('click', resetDatabase);
  copyBtn.addEventListener('click', copyToClipboard);
  
  // Functions
  function updateStats() {
    // Clear existing stats
    statsContainer.innerHTML = '';
    
    // Create stat cards for each collection
    for (const collection in GymDB.collections) {
      const count = GymDB.getAll(GymDB.collections[collection]).length;
      
      const statCard = document.createElement('div');
      statCard.className = 'stat-card';
      
      const title = document.createElement('h3');
      title.textContent = capitalizeFirstLetter(collection);
      
      const countElement = document.createElement('div');
      countElement.className = 'count';
      countElement.textContent = count;
      
      statCard.appendChild(title);
      statCard.appendChild(countElement);
      statsContainer.appendChild(statCard);
    }
  }
  
  function createCollectionTabs() {
    // Create tabs for each collection
    for (const collection in GymDB.collections) {
      const tab = document.createElement('button');
      tab.className = 'tab';
      tab.textContent = capitalizeFirstLetter(collection);
      tab.dataset.collection = collection;
      
      // Set active tab
      if (GymDB.collections[collection] === selectedCollection) {
        tab.classList.add('active');
      }
      
      tab.addEventListener('click', function() {
        // Remove active class from all tabs
        document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
        
        // Add active class to clicked tab
        this.classList.add('active');
        
        // Update selected collection
        selectedCollection = GymDB.collections[this.dataset.collection];
        
        // Display items for selected collection
        displayItems(selectedCollection);
      });
      
      collectionTabs.appendChild(tab);
    }
  }
  
  function displayItems(collection) {
    // Clear table container
    tableContainer.innerHTML = '';
    
    // Get items for selected collection
    const items = GymDB.getAll(collection);
    
    if (items.length === 0) {
      // Display message if no items
      const message = document.createElement('p');
      message.textContent = 'No items in this collection.';
      message.style.textAlign = 'center';
      message.style.padding = '20px';
      message.style.color = '#b0b0b0';
      
      tableContainer.appendChild(message);
      return;
    }
    
    // Create table
    const table = document.createElement('table');
    
    // Create header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    
    // Get column names from first item
    const columns = Object.keys(items[0]).filter(key => 
      // Filter out some complex fields
      !['id', 'clients', 'schedule', 'attendees'].includes(key)
    );
    
    columns.forEach(column => {
      const th = document.createElement('th');
      th.textContent = column;
      headerRow.appendChild(th);
    });
    
    thead.appendChild(headerRow);
    table.appendChild(thead);
    
    // Create body
    const tbody = document.createElement('tbody');
    
    items.forEach(item => {
      const row = document.createElement('tr');
      
      columns.forEach(column => {
        const td = document.createElement('td');
        
        // Format based on type
        if (item[column] === null) {
          td.textContent = '-';
        } else if (typeof item[column] === 'object') {
          td.textContent = 'Object';
        } else if (column.toLowerCase().includes('date') && item[column]) {
          // Format date
          const date = new Date(item[column]);
          td.textContent = date.toLocaleString();
        } else {
          td.textContent = item[column];
        }
        
        row.appendChild(td);
      });
      
      tbody.appendChild(row);
    });
    
    table.appendChild(tbody);
    tableContainer.appendChild(table);
  }
  
  function exportDatabase() {
    // Export database to JSON
    const data = GymDB.exportData();
    
    // Display in textarea
    exportArea.value = JSON.stringify(data, null, 2);
    
    // Show notification
    showNotification('Database exported successfully.', 'success');
    
    // Scroll to export area
    exportArea.scrollIntoView({ behavior: 'smooth' });
  }
  
  function resetDatabase() {
    // Confirm reset
    if (confirm('Are you sure you want to reset the database? This will delete all current data and reinitialize with sample data.')) {
      // Reset database
      GymDB.initialize(true);
      
      // Update UI
      updateStats();
      displayItems(selectedCollection);
      
      // Show notification
      showNotification('Database reset successfully.', 'success');
    }
  }
  
  function copyToClipboard() {
    // Select text
    exportArea.select();
    
    // Copy text
    document.execCommand('copy');
    
    // Show notification
    showNotification('Copied to clipboard.', 'success');
  }
  
  function showNotification(message, type) {
    // Set notification message and type
    notification.textContent = message;
    notification.className = `notification ${type}`;
    
    // Show notification
    notification.style.display = 'block';
    
    // Hide notification after 3 seconds
    setTimeout(function() {
      notification.style.display = 'none';
    }, 3000);
  }
  
  function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }
});
