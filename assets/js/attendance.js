document.addEventListener('DOMContentLoaded', function() {
  // Check if GymDB is initialized
  if (!window.GymDB) {
    console.error('Database not initialized');
    return;
  }
  
  // Elements
  const memberSelect = document.getElementById('memberName');
  const checkInDateInput = document.getElementById('checkInDate');
  const checkInTimeInput = document.getElementById('checkInTime');
  const purposeSelect = document.getElementById('purpose');
  const attendanceForm = document.getElementById('attendanceForm');
  const attendanceRecordsBody = document.getElementById('attendanceRecords');
  const todayCountElement = document.getElementById('todayCount');
  const totalCountElement = document.getElementById('totalCount');
  
  // Set default date and time
  const now = new Date();
  const dateString = now.toISOString().split('T')[0];
  checkInDateInput.value = dateString;
  
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  checkInTimeInput.value = `${hours}:${minutes}`;
  
  // Load members into select dropdown
  function loadMembers() {
    const members = GymDB.getAll(GymDB.collections.members);
    
    // Clear existing options except the first one
    while (memberSelect.options.length > 1) {
      memberSelect.remove(1);
    }
    
    // Add members to select
    members.forEach(member => {
      const option = document.createElement('option');
      option.value = member.id;
      option.textContent = member.fullName;
      memberSelect.appendChild(option);
    });
  }
  
  // Load attendance records
  function loadAttendanceRecords() {
    // Get attendance records from database
    const records = GymDB.getAll('gym_attendance') || [];
    
    // Sort by date and time (most recent first)
    records.sort((a, b) => {
      const dateA = new Date(`${a.date} ${a.time}`);
      const dateB = new Date(`${b.date} ${b.time}`);
      return dateB - dateA;
    });
    
    // Clear existing records
    attendanceRecordsBody.innerHTML = '';
    
    // Count today's check-ins
    const today = new Date().toISOString().split('T')[0];
    let todayCount = 0;
    
    // Add records to table
    records.forEach(record => {
      const row = document.createElement('tr');
      
      // Count today's records
      if (record.date === today) {
        todayCount++;
      }
      
      // Create cells
      const memberCell = document.createElement('td');
      memberCell.textContent = record.memberName;
      
      const dateCell = document.createElement('td');
      dateCell.textContent = formatDate(record.date);
      
      const timeCell = document.createElement('td');
      timeCell.textContent = record.time;
      
      const purposeCell = document.createElement('td');
      purposeCell.textContent = record.purpose;
      
      // Add cells to row
      row.appendChild(memberCell);
      row.appendChild(dateCell);
      row.appendChild(timeCell);
      row.appendChild(purposeCell);
      
      // Add row to table
      attendanceRecordsBody.appendChild(row);
    });
    
    // Update stats
    todayCountElement.textContent = todayCount;
    totalCountElement.textContent = records.length;
  }
  
  // Format date for display
  function formatDate(dateString) {
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  }
  
  // Handle form submission
  attendanceForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form values
    const memberId = memberSelect.value;
    const memberName = memberSelect.options[memberSelect.selectedIndex].text;
    const date = checkInDateInput.value;
    const time = checkInTimeInput.value;
    const purpose = purposeSelect.value;
    
    // Validate
    if (!memberId || !date || !time || !purpose) {
      alert('Please fill in all fields');
      return;
    }
    
    // Create attendance record
    const attendanceRecord = {
      memberId,
      memberName,
      date,
      time,
      purpose,
      timestamp: new Date().toISOString()
    };
    
    // Add to database
    const collection = 'gym_attendance';
    GymDB.insert(collection, attendanceRecord);
    
    // Reset form and reload records
    attendanceForm.reset();
    
    // Reset date and time to current
    const now = new Date();
    const dateString = now.toISOString().split('T')[0];
    checkInDateInput.value = dateString;
    
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    checkInTimeInput.value = `${hours}:${minutes}`;
    
    loadAttendanceRecords();
    
    // Show success message
    alert('Check-in recorded successfully');
  });
  
  // Initial load
  loadMembers();
  loadAttendanceRecords();
});
