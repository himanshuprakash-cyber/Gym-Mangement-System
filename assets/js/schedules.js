// Display all schedules when the page loads
document.addEventListener('DOMContentLoaded', function() {
  // Check if database is initialized
  if (window.GymDB) {
    displaySchedulesList();
    populateTrainerDropdown();
  } else {
    console.error('Database not initialized');
    const errorMsg = document.createElement('div');
    errorMsg.style.backgroundColor = 'rgba(244, 67, 54, 0.1)';
    errorMsg.style.padding = '15px';
    errorMsg.style.borderRadius = '5px';
    errorMsg.style.borderLeft = '4px solid #F44336';
    errorMsg.style.marginBottom = '20px';
    errorMsg.innerHTML = '<h3 style="margin-top:0; color: #F44336;">Error</h3><p>Database not initialized. Please refresh the page or contact support.</p>';
    document.getElementById('schedulesListContainer').appendChild(errorMsg);
  }
  
  // Set up event listeners for buttons
  document.getElementById('showRegistrationFormBtn').addEventListener('click', function() {
    document.getElementById('schedulesListContainer').style.display = 'none';
    document.getElementById('scheduleForm').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'none';
  });
  
  document.getElementById('cancelBtn').addEventListener('click', function() {
    document.getElementById('scheduleForm').style.display = 'none';
    document.getElementById('schedulesListContainer').style.display = 'block';
    document.getElementById('showRegistrationFormBtn').style.display = 'block';
    document.getElementById('scheduleForm').reset();
  });
  
  // Set current date as default for date input
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    dateInput.value = `${year}-${month}-${day}`;
    dateInput.min = `${year}-${month}-${day}`; // Can't schedule in the past
  }
  
  const form = document.getElementById('scheduleForm');
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }
});

function populateTrainerDropdown() {
  const trainerSelect = document.getElementById('trainer');
  if (!trainerSelect) return;
  
  // Get all trainers from database
  const trainers = GymDB.getAll(GymDB.collections.trainers);
  
  // Sort trainers by name
  trainers.sort((a, b) => a.fullName.localeCompare(b.fullName));
  
  // Add trainers to dropdown
  trainers.forEach(trainer => {
    const option = document.createElement('option');
    option.value = trainer.fullName;
    option.textContent = `${trainer.fullName} (${trainer.specialization})`;
    trainerSelect.appendChild(option);
  });
}

function displaySchedulesList() {
  const schedulesContainer = document.getElementById('schedulesListContainer');
  schedulesContainer.innerHTML = ''; // Clear the container
  schedulesContainer.style.width = '100%'; // Ensure container uses full width
  
  // Get all schedules
  const schedules = GymDB.getAll(GymDB.collections.schedules);
  
  // Add title and stats
  const statsDiv = document.createElement('div');
  statsDiv.style.backgroundColor = 'rgba(255, 140, 0, 0.1)';
  statsDiv.style.padding = '15px';
  statsDiv.style.borderRadius = '5px';
  statsDiv.style.marginBottom = '20px';
  statsDiv.style.textAlign = 'center';
  
  const title = document.createElement('h3');
  title.textContent = 'Weekly Class Schedule';
  title.style.color = '#FF8C00';
  title.style.marginTop = '0';
  
  // Get unique dates and class types
  const uniqueDates = [...new Set(schedules.map(s => s.date))];
  const uniqueTypes = [...new Set(schedules.map(s => s.type))];
  
  const statsText = document.createElement('p');
  statsText.innerHTML = `<strong>${schedules.length}</strong> total classes | <strong>${uniqueDates.length}</strong> days with classes | <strong>${uniqueTypes.length}</strong> class types`;
  statsText.style.marginBottom = '0';
  
  statsDiv.appendChild(title);
  statsDiv.appendChild(statsText);
  schedulesContainer.appendChild(statsDiv);
  
  if (schedules.length === 0) {
    const noSchedules = document.createElement('p');
    noSchedules.textContent = 'No classes scheduled. Use the button below to create a new class.';
    noSchedules.style.textAlign = 'center';
    noSchedules.style.color = '#b0b0b0';
    noSchedules.style.padding = '20px';
    schedulesContainer.appendChild(noSchedules);
  } else {
    // Create weekly view container
    const weeklyViewContainer = document.createElement('div');
    weeklyViewContainer.style.overflowX = 'auto'; // Enable horizontal scrolling if needed
    weeklyViewContainer.style.width = '100%'; // Full width
    
    // Create table for weekly schedule
    const scheduleTable = document.createElement('table');
    scheduleTable.style.width = '100%';
    scheduleTable.style.tableLayout = 'fixed'; // Fix table layout to control column widths
    scheduleTable.style.borderCollapse = 'collapse';
    scheduleTable.style.marginBottom = '20px';
    scheduleTable.style.backgroundColor = 'rgba(30, 30, 30, 0.6)';
    scheduleTable.style.borderRadius = '5px';
    scheduleTable.style.overflow = 'hidden';
    
    // Create table header
    const tableHeader = document.createElement('thead');
    const headerRow = document.createElement('tr');
    
    // Time column
    const timeHeader = document.createElement('th');
    timeHeader.textContent = 'Time';
    timeHeader.style.padding = '12px';
    timeHeader.style.backgroundColor = 'rgba(10, 10, 10, 0.8)';
    timeHeader.style.color = '#FF8C00';
    timeHeader.style.textAlign = 'left';
    timeHeader.style.borderBottom = '2px solid #333';
    timeHeader.style.width = '8%'; // Narrower time column
    headerRow.appendChild(timeHeader);
    
    // Day columns (Monday to Saturday)
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    days.forEach(day => {
      const dayHeader = document.createElement('th');
      dayHeader.textContent = day;
      dayHeader.style.padding = '12px';
      dayHeader.style.backgroundColor = 'rgba(10, 10, 10, 0.8)';
      dayHeader.style.color = '#FF8C00';
      dayHeader.style.textAlign = 'center';
      dayHeader.style.borderBottom = '2px solid #333';
      dayHeader.style.width = `${92/days.length}%`; // Distribute remaining width evenly
      headerRow.appendChild(dayHeader);
    });
    
    tableHeader.appendChild(headerRow);
    scheduleTable.appendChild(tableHeader);
    
    // Create table body
    const tableBody = document.createElement('tbody');
    
    // Define time slots (from 6 AM to 9 PM in 1-hour increments)
    const timeSlots = [];
    for (let hour = 6; hour <= 21; hour++) {
      const formattedHour = hour % 12 === 0 ? 12 : hour % 12;
      const ampm = hour < 12 ? 'AM' : 'PM';
      timeSlots.push(`${formattedHour}:00 ${ampm}`);
    }
    
    // Group schedules by day of week and time slot
    const schedulesByDayAndTime = {};
    
    // Initialize the data structure
    days.forEach(day => {
      schedulesByDayAndTime[day] = {};
      timeSlots.forEach(timeSlot => {
        schedulesByDayAndTime[day][timeSlot] = [];
      });
    });
    
    // Map each schedule to its day and closest time slot
    schedules.forEach(schedule => {
      const dateObj = new Date(schedule.date);
      const dayOfWeek = days[dateObj.getDay() === 0 ? 6 : dateObj.getDay() - 1]; // Convert from 0-6 (Sun-Sat) to our days array
      
      if (!dayOfWeek) return; // Skip if day is Sunday (not in our table)
      
      // Find the closest time slot
      const [hours, minutes] = schedule.startTime.split(':').map(Number);
      const hour = hours % 12 === 0 ? 12 : hours % 12;
      const ampm = hours < 12 ? 'AM' : 'PM';
      const timeSlot = `${hour}:00 ${ampm}`;
      
      // If this time slot exists in our defined slots, add the schedule
      if (timeSlots.includes(timeSlot)) {
        schedulesByDayAndTime[dayOfWeek][timeSlot].push(schedule);
      } else {
        // Find the closest time slot
        let closestSlot = timeSlots[0];
        for (const slot of timeSlots) {
          const [slotHour, slotMin] = slot.split(':');
          const slotHourNum = parseInt(slotHour) + (slot.includes('PM') && slotHour !== '12' ? 12 : 0);
          
          if (Math.abs(slotHourNum - hours) < Math.abs(parseInt(closestSlot) - hours)) {
            closestSlot = slot;
          }
        }
        schedulesByDayAndTime[dayOfWeek][closestSlot].push(schedule);
      }
    });
    
    // Create rows for each time slot
    timeSlots.forEach(timeSlot => {
      const row = document.createElement('tr');
      row.style.borderBottom = '1px solid #333';
      
      // Time cell
      const timeCell = document.createElement('td');
      timeCell.textContent = timeSlot;
      timeCell.style.padding = '10px';
      timeCell.style.borderRight = '1px solid #333';
      timeCell.style.fontWeight = 'bold';
      timeCell.style.backgroundColor = 'rgba(40, 40, 40, 0.7)';
      row.appendChild(timeCell);
      
      // Day cells
      days.forEach(day => {
        const dayCell = document.createElement('td');
        dayCell.style.padding = '10px';
        dayCell.style.borderRight = '1px solid #333';
        dayCell.style.verticalAlign = 'top';
        dayCell.style.height = '100px'; // Fixed height for cells
        
        // Get schedules for this day and time slot
        const schedulesList = schedulesByDayAndTime[day][timeSlot];
        
        if (schedulesList.length > 0) {
          // Create a container for multiple classes in the same slot
          const classesContainer = document.createElement('div');
          classesContainer.style.display = 'flex';
          classesContainer.style.flexDirection = 'row';
          classesContainer.style.flexWrap = 'wrap';
          classesContainer.style.gap = '8px';
          classesContainer.style.justifyContent = 'space-around';
          classesContainer.style.width = '100%';
          
          schedulesList.forEach(schedule => {
            // Create class card
            const classCard = document.createElement('div');
            classCard.style.backgroundColor = 'rgba(255, 140, 0, 0.2)';
            classCard.style.borderLeft = '3px solid #FF8C00';
            classCard.style.padding = '8px';
            classCard.style.borderRadius = '3px';
            classCard.style.flex = schedulesList.length > 1 ? '0 0 48%' : '1';
            classCard.style.maxWidth = schedulesList.length > 1 ? '48%' : '100%';
            classCard.style.boxSizing = 'border-box';
            
            // Add hover effect
            classCard.addEventListener('mouseover', function() {
              this.style.transform = 'translateY(-2px)';
              this.style.boxShadow = '0 2px 5px rgba(255, 140, 0, 0.3)';
              this.style.transition = 'all 0.3s ease';
            });
            classCard.addEventListener('mouseout', function() {
              this.style.transform = 'translateY(0)';
              this.style.boxShadow = 'none';
            });
            
            // Class name
            const className = document.createElement('div');
            className.textContent = schedule.name;
            className.style.fontWeight = 'bold';
            className.style.color = '#FF8C00';
            className.style.fontSize = '0.9rem';
            className.style.whiteSpace = 'nowrap';
            className.style.overflow = 'hidden';
            className.style.textOverflow = 'ellipsis';
            classCard.appendChild(className);
            
            // Class time
            const classTime = document.createElement('div');
            classTime.textContent = `${schedule.startTime} - ${schedule.endTime}`;
            classTime.style.fontSize = '0.8rem';
            classTime.style.marginTop = '3px';
            classCard.appendChild(classTime);
            
            // Class trainer
            const classTrainer = document.createElement('div');
            classTrainer.textContent = `Trainer: ${schedule.trainer}`;
            classTrainer.style.fontSize = '0.8rem';
            classTrainer.style.whiteSpace = 'nowrap';
            classTrainer.style.overflow = 'hidden';
            classTrainer.style.textOverflow = 'ellipsis';
            classCard.appendChild(classTrainer);
            
            // Class capacity
            const classCapacity = document.createElement('div');
            classCapacity.textContent = `${schedule.currentAttendees}/${schedule.capacity} spots`;
            classCapacity.style.fontSize = '0.8rem';
            classCard.appendChild(classCapacity);
            
            // Book button
            const bookButton = document.createElement('button');
            bookButton.textContent = schedule.currentAttendees >= schedule.capacity ? 'Full' : 'Book';
            bookButton.style.backgroundColor = schedule.currentAttendees >= schedule.capacity ? '#666' : '#FF8C00';
            bookButton.style.color = 'white';
            bookButton.style.border = 'none';
            bookButton.style.borderRadius = '3px';
            bookButton.style.padding = '3px 8px';
            bookButton.style.marginTop = '5px';
            bookButton.style.cursor = schedule.currentAttendees >= schedule.capacity ? 'not-allowed' : 'pointer';
            bookButton.style.width = '100%';
            bookButton.style.fontSize = '0.8rem';
            bookButton.disabled = schedule.currentAttendees >= schedule.capacity;
            
            classCard.appendChild(bookButton);
            classesContainer.appendChild(classCard);
          });
          
          dayCell.appendChild(classesContainer);
        } else {
          dayCell.style.color = '#555';
          dayCell.style.textAlign = 'center';
          dayCell.style.verticalAlign = 'middle';
          dayCell.textContent = '-';
        }
        
        row.appendChild(dayCell);
      });
      
      tableBody.appendChild(row);
    });
    
    scheduleTable.appendChild(tableBody);
    weeklyViewContainer.appendChild(scheduleTable);
    schedulesContainer.appendChild(weeklyViewContainer);
  }
  
  // Add the view toggle buttons
  const viewToggleContainer = document.createElement('div');
  viewToggleContainer.style.display = 'flex';
  viewToggleContainer.style.gap = '10px';
  viewToggleContainer.style.marginBottom = '20px';
  
  const weeklyViewBtn = document.createElement('button');
  weeklyViewBtn.textContent = 'Weekly View';
  weeklyViewBtn.style.flex = '1';
  weeklyViewBtn.style.padding = '8px';
  weeklyViewBtn.style.backgroundColor = '#FF8C00';
  weeklyViewBtn.style.color = 'white';
  weeklyViewBtn.style.border = 'none';
  weeklyViewBtn.style.borderRadius = '4px';
  weeklyViewBtn.style.cursor = 'pointer';
  weeklyViewBtn.disabled = true; // Already on weekly view
  
  const listViewBtn = document.createElement('button');
  listViewBtn.textContent = 'List View';
  listViewBtn.style.flex = '1';
  listViewBtn.style.padding = '8px';
  listViewBtn.style.backgroundColor = '#555';
  listViewBtn.style.color = 'white';
  listViewBtn.style.border = 'none';
  listViewBtn.style.borderRadius = '4px';
  listViewBtn.style.cursor = 'pointer';
  listViewBtn.onclick = displaySchedulesListView;
  
  viewToggleContainer.appendChild(weeklyViewBtn);
  viewToggleContainer.appendChild(listViewBtn);
  
  schedulesContainer.insertBefore(viewToggleContainer, statsDiv.nextSibling);
}

function displaySchedulesListView() {
  const schedulesContainer = document.getElementById('schedulesListContainer');
  schedulesContainer.innerHTML = ''; // Clear the container
  
  // Get all schedules
  const schedules = GymDB.getAll(GymDB.collections.schedules);
  
  // Add title and stats
  const statsDiv = document.createElement('div');
  statsDiv.style.backgroundColor = 'rgba(255, 140, 0, 0.1)';
  statsDiv.style.padding = '15px';
  statsDiv.style.borderRadius = '5px';
  statsDiv.style.marginBottom = '20px';
  statsDiv.style.textAlign = 'center';
  
  const title = document.createElement('h3');
  title.textContent = 'Class Schedule - List View';
  title.style.color = '#FF8C00';
  title.style.marginTop = '0';
  
  // Get unique dates and class types
  const uniqueDates = [...new Set(schedules.map(s => s.date))];
  const uniqueTypes = [...new Set(schedules.map(s => s.type))];
  
  const statsText = document.createElement('p');
  statsText.innerHTML = `<strong>${schedules.length}</strong> total classes | <strong>${uniqueDates.length}</strong> days with classes | <strong>${uniqueTypes.length}</strong> class types`;
  statsText.style.marginBottom = '0';
  
  statsDiv.appendChild(title);
  statsDiv.appendChild(statsText);
  schedulesContainer.appendChild(statsDiv);
  
  // Add the view toggle buttons
  const viewToggleContainer = document.createElement('div');
  viewToggleContainer.style.display = 'flex';
  viewToggleContainer.style.gap = '10px';
  viewToggleContainer.style.marginBottom = '20px';
  
  const weeklyViewBtn = document.createElement('button');
  weeklyViewBtn.textContent = 'Weekly View';
  weeklyViewBtn.style.flex = '1';
  weeklyViewBtn.style.padding = '8px';
  weeklyViewBtn.style.backgroundColor = '#555';
  weeklyViewBtn.style.color = 'white';
  weeklyViewBtn.style.border = 'none';
  weeklyViewBtn.style.borderRadius = '4px';
  weeklyViewBtn.style.cursor = 'pointer';
  weeklyViewBtn.onclick = displaySchedulesList;
  
  const listViewBtn = document.createElement('button');
  listViewBtn.textContent = 'List View';
  listViewBtn.style.flex = '1';
  listViewBtn.style.padding = '8px';
  listViewBtn.style.backgroundColor = '#FF8C00';
  listViewBtn.style.color = 'white';
  listViewBtn.style.border = 'none';
  listViewBtn.style.borderRadius = '4px';
  listViewBtn.style.cursor = 'pointer';
  listViewBtn.style.fontWeight = 'bold';
  listViewBtn.disabled = true; // Already on list view
  
  viewToggleContainer.appendChild(weeklyViewBtn);
  viewToggleContainer.appendChild(listViewBtn);
  
  schedulesContainer.insertBefore(viewToggleContainer, statsDiv.nextSibling);
  
  if (schedules.length === 0) {
    const noSchedules = document.createElement('p');
    noSchedules.textContent = 'No classes scheduled. Use the button below to create a new class.';
    noSchedules.style.textAlign = 'center';
    noSchedules.style.color = '#b0b0b0';
    noSchedules.style.padding = '20px';
    schedulesContainer.appendChild(noSchedules);
  } else {
    // Sort schedules by date and time
    schedules.sort((a, b) => {
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date);
      }
      return a.startTime.localeCompare(b.startTime);
    });
    
    // Group schedules by date
    const schedulesByDate = {};
    schedules.forEach(schedule => {
      if (!schedulesByDate[schedule.date]) {
        schedulesByDate[schedule.date] = [];
      }
      schedulesByDate[schedule.date].push(schedule);
    });
    
    // Create schedule cards by date
    Object.keys(schedulesByDate).sort().forEach(date => {
      const dateSchedules = schedulesByDate[date];
      
      // Add date header
      const dateHeader = document.createElement('h4');
      const dateObj = new Date(date);
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      dateHeader.textContent = dateObj.toLocaleDateString('en-US', options);
      dateHeader.style.color = '#FF8C00';
      dateHeader.style.marginTop = '20px';
      dateHeader.style.marginBottom = '10px';
      dateHeader.style.borderBottom = '1px solid #333';
      dateHeader.style.paddingBottom = '5px';
      schedulesContainer.appendChild(dateHeader);
      
      // Create schedule grid
      const scheduleGrid = document.createElement('div');
      scheduleGrid.style.display = 'grid';
      scheduleGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))';
      scheduleGrid.style.gap = '15px';
      
      dateSchedules.forEach(schedule => {
        // Create schedule card
        const card = document.createElement('div');
        card.style.backgroundColor = 'rgba(30, 30, 30, 0.8)';
        card.style.borderRadius = '5px';
        card.style.padding = '15px';
        card.style.boxShadow = '0 2px 5px rgba(0, 0, 0, 0.2)';
        card.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
        
        // Add hover effect
        card.addEventListener('mouseover', function() {
          this.style.transform = 'translateY(-5px)';
          this.style.boxShadow = '0 5px 15px rgba(255, 140, 0, 0.3)';
        });
        card.addEventListener('mouseout', function() {
          this.style.transform = 'translateY(0)';
          this.style.boxShadow = '0 2px 5px rgba(0, 0, 0, 0.2)';
        });
        
        // Add schedule type and name
        const header = document.createElement('div');
        header.style.display = 'flex';
        header.style.justifyContent = 'space-between';
        header.style.alignItems = 'center';
        header.style.marginBottom = '10px';
        
        const name = document.createElement('h4');
        name.textContent = schedule.name;
        name.style.margin = '0';
        name.style.color = 'white';
        
        const typeTag = document.createElement('span');
        typeTag.textContent = schedule.type;
        typeTag.style.backgroundColor = '#FF8C00';
        typeTag.style.color = 'white';
        typeTag.style.padding = '3px 8px';
        typeTag.style.borderRadius = '12px';
        typeTag.style.fontSize = '0.8rem';
        
        header.appendChild(name);
        header.appendChild(typeTag);
        card.appendChild(header);
        
        // Add schedule details
        const details = document.createElement('div');
        details.style.fontSize = '0.9rem';
        details.style.color = '#b0b0b0';
        
        const time = document.createElement('p');
        time.innerHTML = `<strong>Time:</strong> ${schedule.startTime} - ${schedule.endTime}`;
        time.style.margin = '5px 0';
        details.appendChild(time);
        
        const trainer = document.createElement('p');
        trainer.innerHTML = `<strong>Trainer:</strong> ${schedule.trainer}`;
        trainer.style.margin = '5px 0';
        details.appendChild(trainer);
        
        const room = document.createElement('p');
        room.innerHTML = `<strong>Room:</strong> ${schedule.room}`;
        room.style.margin = '5px 0';
        details.appendChild(room);
        
        const capacity = document.createElement('p');
        capacity.innerHTML = `<strong>Capacity:</strong> ${schedule.currentAttendees}/${schedule.capacity}`;
        capacity.style.margin = '5px 0';
        details.appendChild(capacity);
        
        card.appendChild(details);
        
        // Add progress bar for capacity
        const capacityPercent = (schedule.currentAttendees / schedule.capacity) * 100;
        
        const progressContainer = document.createElement('div');
        progressContainer.style.width = '100%';
        progressContainer.style.backgroundColor = '#333';
        progressContainer.style.borderRadius = '5px';
        progressContainer.style.height = '8px';
        progressContainer.style.marginTop = '10px';
        
        const progressBar = document.createElement('div');
        progressBar.style.width = `${capacityPercent}%`;
        progressBar.style.backgroundColor = getCapacityColor(capacityPercent);
        progressBar.style.borderRadius = '5px';
        progressBar.style.height = '8px';
        
        progressContainer.appendChild(progressBar);
        card.appendChild(progressContainer);
        
        // Add book button for users
        const bookButton = document.createElement('button');
        bookButton.textContent = 'Book Class';
        bookButton.style.backgroundColor = '#FF8C00';
        bookButton.style.color = 'white';
        bookButton.style.border = 'none';
        bookButton.style.borderRadius = '5px';
        bookButton.style.padding = '5px 10px';
        bookButton.style.marginTop = '10px';
        bookButton.style.cursor = 'pointer';
        bookButton.style.width = '100%';
        bookButton.style.fontWeight = 'bold';
        
        // Disable if full
        if (schedule.currentAttendees >= schedule.capacity) {
          bookButton.disabled = true;
          bookButton.textContent = 'Class Full';
          bookButton.style.backgroundColor = '#666';
          bookButton.style.cursor = 'not-allowed';
        }
        
        card.appendChild(bookButton);
        
        scheduleGrid.appendChild(card);
      });
      
      schedulesContainer.appendChild(scheduleGrid);
    });
  }
}

function getCapacityColor(percent) {
  if (percent >= 90) {
    return '#f44336'; // red
  } else if (percent >= 70) {
    return '#ff9800'; // orange
  } else {
    return '#4CAF50'; // green
  }
}

function displayAllSchedules(container, elementToReplace, formElement) {
  // This function is kept for backward compatibility
  // Redirect to the new UI pattern
  document.getElementById('scheduleForm').style.display = 'none';
  document.getElementById('schedulesListContainer').style.display = 'block';
  document.getElementById('showRegistrationFormBtn').style.display = 'block';
  displaySchedulesList();
}

function handleFormSubmit(event) {
  event.preventDefault();
  const scheduleName = document.getElementById('name').value;
  const scheduleDate = document.getElementById('date').value;
  const startTime = document.getElementById('startTime').value;
  const endTime = document.getElementById('endTime').value;
  const trainer = document.getElementById('trainer').value;
  const capacity = parseInt(document.getElementById('capacity').value, 10);
  const type = document.getElementById('type').value;
  
  // Check if database is initialized
  if (!window.GymDB) {
    alert('Database not initialized. Please try again later.');
    return;
  }
  
  // Create schedule object
  const scheduleData = {
    name: scheduleName,
    date: scheduleDate,
    startTime,
    endTime,
    trainer,
    capacity,
    type,
    description: `${type} class with ${trainer}`,
    currentAttendees: 0,
    attendees: [],
    status: 'Scheduled',
    room: getRandomRoom()
  };
  
  // Insert into database
  const newSchedule = GymDB.insert(GymDB.collections.schedules, scheduleData);
  
  if (newSchedule) {
    // Create success message
    const successMsg = document.createElement('div');
    successMsg.style.backgroundColor = 'rgba(255, 140, 0, 0.1)';
    successMsg.style.padding = '15px';
    successMsg.style.borderRadius = '5px';
    successMsg.style.borderLeft = '4px solid #FF8C00';
    successMsg.style.marginBottom = '20px';
    successMsg.style.color = '#f5f5f5';
    successMsg.innerHTML = `
      <h3 style="margin-top:0">Schedule Added Successfully!</h3>
      <p>${scheduleName} has been scheduled for ${scheduleDate}.</p>
      <p>Time: ${startTime} - ${endTime}</p>
      <p>Trainer: ${trainer}</p>
      <p>Current schedule count: ${GymDB.getAll(GymDB.collections.schedules).length}</p>
    `;
    
    // Insert success message before the form
    const formContainer = document.getElementById('scheduleForm');
    formContainer.prepend(successMsg);
    
    // Reset form
    document.getElementById('scheduleForm').reset();
    
    // After 3 seconds, show the schedules list and hide the form
    setTimeout(() => {
      // Remove success message
      successMsg.remove();
      // Show schedules list
      document.getElementById('scheduleForm').style.display = 'none';
      document.getElementById('schedulesListContainer').style.display = 'block';
      document.getElementById('showRegistrationFormBtn').style.display = 'block';
      // Refresh the list
      displaySchedulesList();
    }, 3000);
  } else {
    alert('Error adding schedule. Please try again.');
  }
}

function getRandomRoom() {
  const rooms = ['Studio A', 'Studio B', 'Main Gym', 'Yoga Room', 'Spin Room', 'Pool Area'];
  return rooms[Math.floor(Math.random() * rooms.length)];
}

// Format currency in INR
function formatCurrencyINR(amount) {
  return '₹ ' + parseFloat(amount).toLocaleString('en-IN');
}

// Function to create a class card for schedules
function createClassCard(schedule) {
  const card = document.createElement('div');
  card.className = 'class-card';
  
  // Calculate capacity percentage
  const capacityPercent = Math.round((schedule.currentAttendees / schedule.capacity) * 100);
  const capacityClass = capacityPercent >= 80 ? 'high' : capacityPercent >= 50 ? 'medium' : 'low';
  
  // Format fee in INR
  const formattedFee = schedule.fee ? formatCurrencyINR(schedule.fee) : '₹ 0';
  
  card.innerHTML = `
    <div class="class-header">
      <h3>${schedule.name}</h3>
      <span class="class-type">${schedule.type || 'General'}</span>
    </div>
    <div class="class-details">
      <p><i class="fas fa-calendar"></i> ${formatDate(schedule.date)}</p>
      <p><i class="fas fa-clock"></i> ${schedule.startTime} - ${schedule.endTime}</p>
      <p><i class="fas fa-user"></i> ${schedule.trainer}</p>
      <p><i class="fas fa-rupee-sign"></i> ${formattedFee}</p>
      <p><i class="fas fa-map-marker-alt"></i> ${schedule.room || 'Main Gym'}</p>
      <div class="capacity">
        <div class="capacity-text">
          <span>Capacity: ${schedule.currentAttendees}/${schedule.capacity}</span>
          <span class="capacity-percent ${capacityClass}">${capacityPercent}%</span>
        </div>
        <div class="capacity-bar">
          <div class="capacity-fill ${capacityClass}" style="width: ${capacityPercent}%"></div>
        </div>
      </div>
    </div>
    <div class="class-actions">
      <button class="book-btn" data-id="${schedule.id}" ${schedule.currentAttendees >= schedule.capacity ? 'disabled' : ''}>
        ${schedule.currentAttendees >= schedule.capacity ? 'Full' : 'Book Class'}
      </button>
      <button class="view-details-btn" data-id="${schedule.id}">Details</button>
    </div>
  `;
  
  return card;
}

// Function to show class details in modal
function showClassDetails(schedule) {
  const detailsContainer = document.getElementById('classDetails');
  
  // Format fee in INR
  const formattedFee = schedule.fee ? formatCurrencyINR(schedule.fee) : '₹ 0';
  
  // Calculate capacity percentage
  const capacityPercent = Math.round((schedule.currentAttendees / schedule.capacity) * 100);
  const capacityClass = capacityPercent >= 80 ? 'high' : capacityPercent >= 50 ? 'medium' : 'low';
  
  detailsContainer.innerHTML = `
    <h2>${schedule.name}</h2>
    <div class="details-content">
      <div class="details-left">
        <p><strong>Type:</strong> ${schedule.type || 'General'}</p>
        <p><strong>Date:</strong> ${formatDate(schedule.date)}</p>
        <p><strong>Time:</strong> ${schedule.startTime} - ${schedule.endTime}</p>
        <p><strong>Trainer:</strong> ${schedule.trainer}</p>
        <p><strong>Location:</strong> ${schedule.room || 'Main Gym'}</p>
        <p><strong>Fee:</strong> ${formattedFee}</p>
        <p><strong>Capacity:</strong> ${schedule.currentAttendees} / ${schedule.capacity}</p>
      </div>
      <div class="details-right">
        <div class="capacity-visual">
          <div class="capacity-bar large">
            <div class="capacity-fill ${capacityClass}" style="width: ${capacityPercent}%"></div>
          </div>
          <p class="capacity-label ${capacityClass}">${capacityPercent}% Full</p>
        </div>
        <div class="class-description">
          <h4>Description</h4>
          <p>${schedule.description || 'No description available for this class.'}</p>
        </div>
      </div>
    </div>
    <div class="modal-actions">
      <button class="book-class-btn" data-id="${schedule.id}" ${schedule.currentAttendees >= schedule.capacity ? 'disabled' : ''}>
        ${schedule.currentAttendees >= schedule.capacity ? 'Class is Full' : 'Book This Class'}
      </button>
      <button class="close-modal-btn">Close</button>
    </div>
  `;
  
  // Show modal
  document.getElementById('classDetailsModal').style.display = 'block';
  
  // Add event listeners
  document.querySelector('.close-modal-btn').addEventListener('click', function() {
    document.getElementById('classDetailsModal').style.display = 'none';
  });
  
  document.querySelector('.book-class-btn').addEventListener('click', function() {
    if (schedule.currentAttendees < schedule.capacity) {
      bookClass(schedule.id);
      document.getElementById('classDetailsModal').style.display = 'none';
    }
  });
}

// Function to handle form submission for adding a new class
function handleClassFormSubmit(e) {
  e.preventDefault();
  
  // Get form values
  const name = document.getElementById('className').value.trim();
  const type = document.getElementById('classType').value;
  const date = document.getElementById('classDate').value;
  const startTime = document.getElementById('startTime').value;
  const endTime = document.getElementById('endTime').value;
  const trainer = document.getElementById('trainer').value;
  const capacity = parseInt(document.getElementById('capacity').value);
  const room = document.getElementById('room').value;
  const fee = parseFloat(document.getElementById('fee').value);
  const description = document.getElementById('description').value.trim();
  
  // Basic validation
  if (!name || !date || !startTime || !endTime || !trainer || !capacity) {
    alert('Please fill all required fields');
    return;
  }
  
  // Create schedule object
  const schedule = {
    name,
    type,
    date,
    startTime,
    endTime,
    trainer,
    capacity,
    currentAttendees: 0,
    attendees: [],
    room,
    fee,
    description,
    status: 'Scheduled',
    feeFormatted: formatCurrencyINR(fee)
  };
  
  // Save to database
  GymDB.insert(GymDB.collections.schedules, schedule);
  
  // Reset form
  document.getElementById('scheduleForm').reset();
  
  // Hide form, show list
  document.getElementById('createClassSection').style.display = 'none';
  document.getElementById('schedulesList').style.display = 'block';
  
  // Reload schedules
  loadSchedules();
  
  // Show success message
  showSuccessMessage('New class has been added to the schedule');
}

// Update form field when class type changes
function updateFeeByClassType() {
  const classType = document.getElementById('classType').value;
  const feeInput = document.getElementById('fee');
  
  // Set default fee based on class type (in INR)
  switch(classType) {
    case 'Yoga':
      feeInput.value = '500';
      break;
    case 'HIIT':
      feeInput.value = '700';
      break;
    case 'Strength Training':
      feeInput.value = '600';
      break;
    case 'Cardio':
      feeInput.value = '500';
      break;
    case 'CrossFit':
      feeInput.value = '800';
      break;
    case 'Zumba':
      feeInput.value = '450';
      break;
    case 'Pilates':
      feeInput.value = '600';
      break;
    default:
      feeInput.value = '500';
  }
}
