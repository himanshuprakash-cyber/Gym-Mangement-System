/**
 * GymDB - Client-side database for Gym Management System
 * Uses localStorage for persistent storage
 */

const GymDB = {
  // Database collections
  collections: {
    members: 'gym_members',
    staff: 'gym_staff',
    equipment: 'gym_equipment',
    trainers: 'gym_trainers',
    schedules: 'gym_schedules',
    users: 'gym_users',
    attendance: 'gym_attendance'
  },

  // Currency settings
  currency: {
    code: 'INR',
    symbol: '₹',
    format: function(amount) {
      // Format as Indian Rupees with thousands separators
      return this.symbol + ' ' + amount.toLocaleString('en-IN');
    }
  },

  // Standard CSS for wide layouts to be applied to all pages
  wideLayoutCSS: `
    /* Standard wide layout styles for all pages */
    .wide-container {
      width: 98%;
      max-width: 1800px;
      margin: 0 auto;
      padding: 1rem;
    }
    
    .full-width-section {
      width: 100%;
      box-sizing: border-box;
    }
    
    .content-card {
      background: rgba(40, 40, 40, 0.7);
      border-radius: 10px;
      padding: 2rem;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      margin-bottom: 2rem;
    }
    
    /* Responsive table styles */
    .data-table {
      width: 100%;
      border-collapse: collapse;
      overflow-x: auto;
    }
    
    .data-table th, .data-table td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #444;
    }
    
    .data-table th {
      background-color: rgba(255, 140, 0, 0.2);
      color: #FF8C00;
      position: sticky;
      top: 0;
    }
    
    /* Grid layout for cards and forms */
    .grid-layout {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 2rem;
    }
    
    /* Standard navigation bar */
    .standard-nav {
      background-color: rgba(18, 18, 18, 0.95);
      padding: 15px 0;
      position: sticky;
      top: 0;
      z-index: 1000;
      width: 100%;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
    }
    
    .nav-inner {
      width: 98%;
      max-width: 1800px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    /* Make container wider on larger screens */
    @media (min-width: 1600px) {
      .wide-container, .nav-inner {
        max-width: 1920px;
      }
    }
  `,

  /**
   * Initialize database with default data if empty
   */
  initialize: function() {
    // Create initial data for each collection if it doesn't exist
    Object.values(this.collections).forEach(collection => {
      if (!localStorage.getItem(collection)) {
        localStorage.setItem(collection, JSON.stringify([]));
      }
    });

    // Add admin user if no users exist
    const users = this.getAll(this.collections.users);
    if (users.length === 0) {
      this.insert(this.collections.users, {
        id: this.generateId(),
        username: 'admin',
        password: 'admin123', // In a real app, this would be hashed
        name: 'System Admin',
        role: 'Administrator',
        email: 'admin@gladiatorsgym.com',
        lastLogin: new Date().toISOString()
      });
      
      // Add a standard staff user
      this.insert(this.collections.users, {
        id: this.generateId(),
        username: 'staff',
        password: 'staff123', // In a real app, this would be hashed
        name: 'Staff User',
        role: 'Staff',
        email: 'staff@gladiatorsgym.com',
        lastLogin: new Date().toISOString()
      });
    }
    
    // Add common gym equipment if none exists
    this.initializeCommonEquipment();
    
    // Add common trainers if none exists
    this.initializeCommonTrainers();
    
    // Add common class schedules if none exists
    this.initializeClassSchedules();
    
    // Add common staff members if none exists
    this.initializeStaffMembers();
    
    // Add common members if none exists
    this.initializeGymMembers();

    // Apply the wide layout CSS to the page
    this.applyWideLayoutCSS();
  },

  /**
   * Initialize common gym equipment
   * Adds standard equipment found in most gyms if none exists
   */
  initializeCommonEquipment: function() {
    const equipment = this.getAll(this.collections.equipment);
    if (equipment.length === 0) {
      // Cardio equipment
      [
        { name: 'Treadmill', type: 'Cardio', quantity: 10, price: 1500, condition: 'Excellent' },
        { name: 'Elliptical Machine', type: 'Cardio', quantity: 6, price: 1200, condition: 'Excellent' },
        { name: 'Exercise Bike', type: 'Cardio', quantity: 8, price: 800, condition: 'Good' },
        { name: 'Rowing Machine', type: 'Cardio', quantity: 4, price: 950, condition: 'Excellent' },
        { name: 'Stair Climber', type: 'Cardio', quantity: 3, price: 1100, condition: 'Good' },
        
        // Strength equipment
        { name: 'Bench Press', type: 'Strength', quantity: 5, price: 400, condition: 'Excellent' },
        { name: 'Squat Rack', type: 'Strength', quantity: 4, price: 550, condition: 'Excellent' },
        { name: 'Leg Press Machine', type: 'Strength', quantity: 2, price: 1800, condition: 'Good' },
        { name: 'Smith Machine', type: 'Strength', quantity: 2, price: 2200, condition: 'Excellent' },
        { name: 'Cable Machine', type: 'Strength', quantity: 3, price: 1900, condition: 'Good' },
        { name: 'Lat Pulldown Machine', type: 'Strength', quantity: 3, price: 1300, condition: 'Excellent' },
        { name: 'Chest Press Machine', type: 'Strength', quantity: 2, price: 1400, condition: 'Good' },
        { name: 'Shoulder Press Machine', type: 'Strength', quantity: 2, price: 1350, condition: 'Excellent' },
        { name: 'Leg Extension Machine', type: 'Strength', quantity: 2, price: 1250, condition: 'Good' },
        { name: 'Leg Curl Machine', type: 'Strength', quantity: 2, price: 1250, condition: 'Good' },
        
        // Free weights
        { name: 'Dumbbell Set (5-50 lbs)', type: 'Strength', quantity: 10, price: 1500, condition: 'Excellent' },
        { name: 'Olympic Barbell', type: 'Strength', quantity: 8, price: 250, condition: 'Excellent' },
        { name: 'Weight Plates', type: 'Strength', quantity: 100, price: 2, condition: 'Good' },
        { name: 'Kettlebell Set', type: 'Strength', quantity: 3, price: 400, condition: 'Excellent' },
        
        // Flexibility
        { name: 'Yoga Mat', type: 'Flexibility', quantity: 30, price: 25, condition: 'Good' },
        { name: 'Resistance Bands', type: 'Flexibility', quantity: 20, price: 15, condition: 'Excellent' },
        { name: 'Foam Roller', type: 'Flexibility', quantity: 15, price: 20, condition: 'Good' },
        { name: 'Stretching Area Equipment', type: 'Flexibility', quantity: 1, price: 500, condition: 'Excellent' },
        
        // Accessories
        { name: 'Medicine Ball Set', type: 'Accessory', quantity: 10, price: 35, condition: 'Good' },
        { name: 'BOSU Ball', type: 'Accessory', quantity: 5, price: 120, condition: 'Excellent' },
        { name: 'Battle Ropes', type: 'Accessory', quantity: 3, price: 85, condition: 'Excellent' },
        { name: 'Plyo Box Set', type: 'Accessory', quantity: 2, price: 350, condition: 'Good' },
        { name: 'Weight Lifting Belts', type: 'Accessory', quantity: 10, price: 40, condition: 'Good' },
        { name: 'Lifting Straps', type: 'Accessory', quantity: 15, price: 15, condition: 'Excellent' },
        { name: 'Workout Gloves', type: 'Accessory', quantity: 20, price: 20, condition: 'Good' }
      ].forEach(item => {
        // Calculate total value
        const totalValue = item.quantity * item.price;
        
        // Add maintenance dates
        const now = new Date();
        const nextMaintenance = new Date(now);
        nextMaintenance.setDate(now.getDate() + 90); // 90 days from now
        
        // Insert into database
        this.insert(this.collections.equipment, {
          ...item,
          totalValue,
          status: 'Active',
          lastMaintenance: null,
          nextMaintenance: nextMaintenance.toISOString()
        });
      });
      
      console.log('Common gym equipment initialized successfully');
    }
  },

  /**
   * Initialize common gym trainers
   * Adds trainers with different specializations if none exists
   */
  initializeCommonTrainers: function() {
    const trainers = this.getAll(this.collections.trainers);
    if (trainers.length === 0) {
      [
        { 
          firstName: 'John', 
          lastName: 'Smith', 
          gender: 'Male', 
          specialization: 'Strength Training', 
          experience: 8,
          phone: '555-123-4567',
          email: 'john.smith@gladiatorsgym.com'
        },
        { 
          firstName: 'Emily', 
          lastName: 'Johnson', 
          gender: 'Female', 
          specialization: 'Yoga', 
          experience: 6,
          phone: '555-234-5678',
          email: 'emily.johnson@gladiatorsgym.com'
        },
        { 
          firstName: 'Michael', 
          lastName: 'Williams', 
          gender: 'Male', 
          specialization: 'CrossFit', 
          experience: 7,
          phone: '555-345-6789',
          email: 'michael.williams@gladiatorsgym.com'
        },
        { 
          firstName: 'Sarah', 
          lastName: 'Brown', 
          gender: 'Female', 
          specialization: 'Pilates', 
          experience: 5,
          phone: '555-456-7890',
          email: 'sarah.brown@gladiatorsgym.com'
        },
        { 
          firstName: 'David', 
          lastName: 'Martinez', 
          gender: 'Male', 
          specialization: 'Cardio Training', 
          experience: 9,
          phone: '555-567-8901',
          email: 'david.martinez@gladiatorsgym.com'
        },
        { 
          firstName: 'Jessica', 
          lastName: 'Lee', 
          gender: 'Female', 
          specialization: 'HIIT', 
          experience: 4,
          phone: '555-678-9012',
          email: 'jessica.lee@gladiatorsgym.com'
        },
        { 
          firstName: 'Christopher', 
          lastName: 'Wilson', 
          gender: 'Male', 
          specialization: 'Weight Loss', 
          experience: 10,
          phone: '555-789-0123',
          email: 'chris.wilson@gladiatorsgym.com'
        },
        { 
          firstName: 'Amanda', 
          lastName: 'Taylor', 
          gender: 'Female', 
          specialization: 'Nutrition', 
          experience: 6,
          phone: '555-890-1234',
          email: 'amanda.taylor@gladiatorsgym.com'
        }
      ].forEach(trainer => {
        // Add additional fields
        const fullName = `${trainer.firstName} ${trainer.lastName}`;
        const now = new Date();
        
        // Insert into database
        this.insert(this.collections.trainers, {
          ...trainer,
          fullName,
          status: 'Active',
          hireDate: now.toISOString(),
          clients: [],
          schedule: []
        });
      });
      
      console.log('Common gym trainers initialized successfully');
    }
  },

  /**
   * Initialize common class schedules
   * Adds typical gym classes with trainers if none exists
   */
  initializeClassSchedules: function() {
    const schedules = this.getAll(this.collections.schedules);
    if (schedules.length === 0) {
      // Get trainers
      const trainers = this.getAll(this.collections.trainers);
      if (trainers.length === 0) return; // No trainers to schedule
      
      // Create dates for the next 7 days
      const dates = [];
      const now = new Date();
      for (let i = 0; i < 7; i++) {
        const date = new Date(now);
        date.setDate(now.getDate() + i);
        dates.push(date.toISOString().split('T')[0]); // Format as YYYY-MM-DD
      }
      
      // Map of specializations to class names
      const classTypes = {
        'Strength Training': 'Power Hour',
        'Yoga': 'Morning Flow Yoga',
        'CrossFit': 'CrossFit Challenge',
        'Pilates': 'Core Pilates',
        'Cardio Training': 'Cardio Blast',
        'HIIT': 'HIIT Express',
        'Weight Loss': 'Fat Burner',
        'Nutrition': 'Nutrition Workshop'
      };
      
      // Class times
      const classTimes = [
        { start: '06:00', end: '07:00' },
        { start: '08:00', end: '09:00' },
        { start: '10:00', end: '11:00' },
        { start: '12:00', end: '13:00' },
        { start: '16:00', end: '17:00' },
        { start: '18:00', end: '19:00' },
        { start: '19:30', end: '20:30' }
      ];
      
      // Room options
      const rooms = ['Studio A', 'Studio B', 'Main Gym', 'Yoga Room', 'Spin Room', 'Pool Area'];
      
      // Create schedule for each trainer on random days and times
      trainers.forEach(trainer => {
        // Get class name based on specialization
        const className = classTypes[trainer.specialization] || `${trainer.specialization} Class`;
        
        // Schedule 3-5 classes per trainer
        const numClasses = Math.floor(Math.random() * 3) + 3; // 3-5 classes
        
        for (let i = 0; i < numClasses; i++) {
          // Random date from the next 7 days
          const dateIndex = Math.floor(Math.random() * dates.length);
          const date = dates[dateIndex];
          
          // Random time slot
          const timeIndex = Math.floor(Math.random() * classTimes.length);
          const time = classTimes[timeIndex];
          
          // Random room
          const roomIndex = Math.floor(Math.random() * rooms.length);
          const room = rooms[roomIndex];
          
          // Random capacity between 10-25
          const capacity = Math.floor(Math.random() * 16) + 10;
          
          // Random current attendance (0 to capacity)
          const currentAttendees = Math.floor(Math.random() * (capacity / 2));
          
          // Create schedule
          this.insert(this.collections.schedules, {
            name: className,
            date: date,
            startTime: time.start,
            endTime: time.end,
            trainer: `${trainer.firstName} ${trainer.lastName}`,
            capacity: capacity,
            type: trainer.specialization,
            description: `${trainer.specialization} class with ${trainer.firstName} ${trainer.lastName}`,
            currentAttendees: currentAttendees,
            attendees: [],
            status: 'Scheduled',
            room: room
          });
        }
      });
      
      console.log('Common class schedules initialized successfully');
    }
  },

  /**
   * Initialize common staff members
   * Adds typical gym staff if none exists
   */
  initializeStaffMembers: function() {
    const staff = this.getAll(this.collections.staff);
    if (staff.length === 0) {
      [
        { 
          firstName: 'Robert', 
          lastName: 'Garcia', 
          gender: 'Male', 
          designation: 'Gym Manager',
          email: 'robert.garcia@gladiatorsgym.com',
          address: '123 Main St, City',
          phone: '555-111-2222'
        },
        { 
          firstName: 'Lisa', 
          lastName: 'Parker', 
          gender: 'Female', 
          designation: 'Front Desk Supervisor',
          email: 'lisa.parker@gladiatorsgym.com',
          address: '456 Oak Ave, City',
          phone: '555-222-3333'
        },
        { 
          firstName: 'James', 
          lastName: 'Rodriguez', 
          gender: 'Male', 
          designation: 'Membership Coordinator',
          email: 'james.rodriguez@gladiatorsgym.com',
          address: '789 Pine Rd, City',
          phone: '555-333-4444'
        },
        { 
          firstName: 'Maria', 
          lastName: 'Chen', 
          gender: 'Female', 
          designation: 'Receptionist',
          email: 'maria.chen@gladiatorsgym.com',
          address: '101 Cedar Ln, City',
          phone: '555-444-5555'
        },
        { 
          firstName: 'Kevin', 
          lastName: 'Patel', 
          gender: 'Male', 
          designation: 'Maintenance Supervisor',
          email: 'kevin.patel@gladiatorsgym.com',
          address: '202 Maple Dr, City',
          phone: '555-555-6666'
        },
        { 
          firstName: 'Nicole', 
          lastName: 'Washington', 
          gender: 'Female', 
          designation: 'Cleaner',
          email: 'nicole.washington@gladiatorsgym.com',
          address: '303 Elm St, City',
          phone: '555-666-7777'
        },
        { 
          firstName: 'Mark', 
          lastName: 'Thompson', 
          gender: 'Male', 
          designation: 'IT Support',
          email: 'mark.thompson@gladiatorsgym.com',
          address: '404 Birch Ave, City',
          phone: '555-777-8888'
        },
        { 
          firstName: 'Sophia', 
          lastName: 'Nguyen', 
          gender: 'Female', 
          designation: 'Financial Administrator',
          email: 'sophia.nguyen@gladiatorsgym.com',
          address: '505 Walnut Rd, City',
          phone: '555-888-9999'
        }
      ].forEach(staffMember => {
        // Add additional fields
        const fullName = `${staffMember.firstName} ${staffMember.lastName}`;
        const now = new Date();
        
        // Create username from email (everything before @)
        const username = staffMember.email.split('@')[0];
        // Create default password (first name in lowercase + last 4 digits of phone + !)
        const password = staffMember.firstName.toLowerCase() + staffMember.phone.slice(-4) + '!';
        
        // Add staff to staff collection
        this.insert(this.collections.staff, {
          ...staffMember,
          fullName,
          status: 'Active',
          hireDate: now.toISOString(),
          department: staffMember.designation.includes('Maintenance') || staffMember.designation.includes('Cleaner') ? 'Maintenance' : 
                     staffMember.designation.includes('Financial') || staffMember.designation.includes('IT') ? 'Administration' :
                     'Operations'
        });
        
        // Add staff credentials to users collection for login
        this.insert(this.collections.users, {
          username: username,
          password: password,
          name: fullName,
          role: 'Staff',
          email: staffMember.email,
          lastLogin: null
        });
      });
      
      console.log('Common staff members initialized successfully');
    }
  },

  /**
   * Initialize common gym members
   * Adds sample gym members if none exists
   */
  initializeGymMembers: function() {
    const members = this.getAll(this.collections.members);
    if (members.length === 0) {
      const firstNames = [
        'Thomas', 'Jennifer', 'Daniel', 'Michelle', 'Brian', 'Rebecca', 'Alexander', 'Olivia', 
        'Jonathan', 'Samantha', 'Ryan', 'Katherine', 'Justin', 'Rachel', 'Brandon', 'Stephanie'
      ];
      
      const lastNames = [
        'Johnson', 'Smith', 'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor', 'Anderson',
        'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Garcia', 'Martinez'
      ];
      
      const addresses = [
        '123 Park Ave', '456 Main St', '789 Broadway', '321 Oak Dr', '654 Pine St',
        '987 Maple Rd', '135 Cedar Ln', '246 Elm St', '579 Walnut Pl', '864 Cherry Ct'
      ];
      
      const membershipTypes = ['Regular', 'Premium', 'VIP', 'Student', 'Senior', 'Family'];
      
      // Generate 20 random members
      for (let i = 0; i < 20; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const fullName = `${firstName} ${lastName}`;
        const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`;
        const address = `${addresses[Math.floor(Math.random() * addresses.length)]}, City`;
        const gender = Math.random() > 0.5 ? 'Male' : 'Female';
        const phone = `555-${(Math.floor(Math.random() * 900) + 100)}-${(Math.floor(Math.random() * 9000) + 1000)}`;
        const membershipType = membershipTypes[Math.floor(Math.random() * membershipTypes.length)];
        
        // Random join date within the last 6 months
        const joinDate = new Date();
        joinDate.setMonth(joinDate.getMonth() - Math.floor(Math.random() * 6));
        
        // Next billing date is 30 days after join date
        const nextBillingDate = new Date(joinDate);
        nextBillingDate.setDate(nextBillingDate.getDate() + 30);
        
        // Insert into database
        this.insert(this.collections.members, {
          firstName,
          lastName,
          fullName,
          gender,
          email,
          address,
          phone,
          status: 'Active',
          membershipType,
          joinDate: joinDate.toISOString(),
          nextBillingDate: nextBillingDate.toISOString()
        });
      }
      
      console.log('Common gym members initialized successfully');
    }
  },

  /**
   * Get all items from a collection
   * @param {string} collection - Collection name
   * @return {Array} Array of items
   */
  getAll: function(collection) {
    const data = localStorage.getItem(collection);
    return data ? JSON.parse(data) : [];
  },

  /**
   * Get item by ID
   * @param {string} collection - Collection name
   * @param {string} id - Item ID
   * @return {Object|null} Item or null if not found
   */
  getById: function(collection, id) {
    const items = this.getAll(collection);
    return items.find(item => item.id === id) || null;
  },

  /**
   * Insert new item
   * @param {string} collection - Collection name
   * @param {Object} item - Item to insert
   * @return {Object} Inserted item with ID
   */
  insert: function(collection, item) {
    const items = this.getAll(collection);
    
    // Generate ID if not provided
    if (!item.id) {
      item.id = this.generateId();
    }
    
    // Add created timestamp
    item.createdAt = new Date().toISOString();
    
    items.push(item);
    localStorage.setItem(collection, JSON.stringify(items));
    return item;
  },

  /**
   * Update existing item
   * @param {string} collection - Collection name
   * @param {string} id - Item ID
   * @param {Object} updates - Object with properties to update
   * @return {Object|null} Updated item or null if not found
   */
  update: function(collection, id, updates) {
    const items = this.getAll(collection);
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) return null;
    
    // Update item with new values
    updates.updatedAt = new Date().toISOString();
    items[index] = { ...items[index], ...updates };
    
    localStorage.setItem(collection, JSON.stringify(items));
    return items[index];
  },

  /**
   * Delete item by ID
   * @param {string} collection - Collection name
   * @param {string} id - Item ID
   * @return {boolean} True if deleted, false if not found
   */
  delete: function(collection, id) {
    const items = this.getAll(collection);
    const initialLength = items.length;
    
    const filtered = items.filter(item => item.id !== id);
    
    if (filtered.length === initialLength) return false;
    
    localStorage.setItem(collection, JSON.stringify(filtered));
    return true;
  },

  /**
   * Query items by criteria
   * @param {string} collection - Collection name
   * @param {Object} criteria - Object with properties to match
   * @return {Array} Matching items
   */
  query: function(collection, criteria) {
    const items = this.getAll(collection);
    
    return items.filter(item => {
      return Object.entries(criteria).every(([key, value]) => {
        return item[key] === value;
      });
    });
  },

  /**
   * Check if user credentials are valid
   * @param {string} username - Username
   * @param {string} password - Password
   * @return {Object|null} User object if valid, null if invalid
   */
  login: function(username, password) {
    const users = this.getAll(this.collections.users);
    const user = users.find(u => 
      (u.username === username || u.email === username) && 
      u.password === password // In a real app, passwords would be hashed
    );
    
    if (user) {
      // Update last login time
      this.update(this.collections.users, user.id, {
        lastLogin: new Date().toISOString()
      });
      
      // Return user without password
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    
    return null;
  },

  /**
   * Generate unique ID
   * @return {string} Unique ID
   */
  generateId: function() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  },

  /**
   * Clear all data
   */
  clear: function() {
    Object.values(this.collections).forEach(collection => {
      localStorage.removeItem(collection);
    });
    this.initialize();
  },

  /**
   * Reset database to initial state with sample data
   */
  reset: function() {
    // Clear all data
    Object.values(this.collections).forEach(collection => {
      localStorage.removeItem(collection);
    });
    
    // Re-initialize with sample data
    console.log('Resetting database...');
    this.initialize();
    console.log('Database reset complete with sample data.');
    
    return {
      users: this.getAll(this.collections.users).length,
      members: this.getAll(this.collections.members).length,
      trainers: this.getAll(this.collections.trainers).length,
      staff: this.getAll(this.collections.staff).length,
      equipment: this.getAll(this.collections.equipment).length,
      schedules: this.getAll(this.collections.schedules).length
    };
  },

  /**
   * Import data from JSON
   * @param {Object} data - Object with collections as keys and arrays as values
   */
  import: function(data) {
    Object.entries(data).forEach(([collection, items]) => {
      if (this.collections[collection]) {
        localStorage.setItem(this.collections[collection], JSON.stringify(items));
      }
    });
  },

  /**
   * Export data to JSON
   * @return {Object} Object with collections as keys and arrays as values
   */
  export: function() {
    const data = {};
    Object.entries(this.collections).forEach(([key, collection]) => {
      data[key] = this.getAll(collection);
    });
    return data;
  },

  /**
   * Check in a member
   * @param {string} memberId - ID of the member to check in
   * @param {string|null} classId - Optional ID of the class the member is attending
   * @param {string} checkedBy - Name of the user checking in the member
   * @param {string} checkedByRole - Role of the user checking in the member (Admin/Staff)
   * @param {string} notes - Optional notes about the check-in
   * @return {Object} Attendance record
   */
  checkInMember: function(memberId, classId, checkedBy, checkedByRole, notes = '') {
    // Get member and class info
    const member = this.getById(this.collections.members, memberId);
    if (!member) {
      throw new Error('Member not found');
    }
    
    let className = 'General Gym Visit';
    if (classId) {
      const classObj = this.getById(this.collections.schedules, classId);
      if (classObj) {
        className = `${classObj.name} (${classObj.date}, ${classObj.startTime})`;
        
        // Update class attendance
        this.update(this.collections.schedules, classId, {
          currentAttendees: (classObj.currentAttendees || 0) + 1,
          attendees: [...(classObj.attendees || []), memberId]
        });
      }
    }
    
    // Create attendance record
    const attendanceRecord = {
      memberId: memberId,
      memberName: member.fullName,
      classId: classId || null,
      className: className,
      checkInTime: new Date().toISOString(),
      checkedBy: checkedBy,
      checkedByRole: checkedByRole,
      notes: notes
    };
    
    // Insert into database
    return this.insert(this.collections.attendance, attendanceRecord);
  },

  // Apply the wide layout CSS to the document
  applyWideLayoutCSS: function() {
    if (!document.getElementById('gym-wide-layout-css')) {
      const styleElement = document.createElement('style');
      styleElement.id = 'gym-wide-layout-css';
      styleElement.textContent = this.wideLayoutCSS;
      document.head.appendChild(styleElement);
      console.log('Wide layout CSS applied');
    }
  }
};

// Initialize database on script load
GymDB.initialize();

// Make database available globally
window.GymDB = GymDB; 