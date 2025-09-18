// Mock data for development
const MOCK_USERS = [
  {
    id: 'admin1',
    email: 'admin@company.com',
    password: 'password',
    role: 'admin',
    firstName: 'System',
    lastName: 'Administrator',
    createdAt: new Date('2024-01-15').toISOString(),
    isActive: true,
    avatar: null
  },
  {
    id: 'user1',
    email: 'john.doe@company.com',
    password: 'password',
    role: 'user',
    firstName: 'John',
    lastName: 'Doe',
    createdAt: new Date('2024-02-01').toISOString(),
    isActive: true,
    avatar: null
  },
  {
    id: 'user2',
    email: 'jane.smith@company.com',
    password: 'password',
    role: 'user',
    firstName: 'Jane',
    lastName: 'Smith',
    createdAt: new Date('2024-02-15').toISOString(),
    isActive: true,
    avatar: null
  }
];

// Simulate JWT token generation
const generateToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    exp: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
  };
  return btoa(JSON.stringify(payload));
};

// Simulate token validation
const validateToken = (token) => {
  try {
    const payload = JSON.parse(atob(token));
    if (payload.exp < Date.now()) {
      return null; // Token expired
    }
    return MOCK_USERS.find(user => user.id === payload.id);
  } catch {
    return null; // Invalid token
  }
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const authService = {
  async login(credentials) {
    await delay(1000); // Simulate network delay

    const user = MOCK_USERS.find(
      u => u.email === credentials.email && u.password === credentials.password
    );

    if (!user) {
      return {
        success: false,
        message: 'Invalid email or password'
      };
    }

    if (!user.isActive) {
      return {
        success: false,
        message: 'Account is deactivated'
      };
    }

    const token = generateToken(user);
    const { password, ...userWithoutPassword } = user;

    return {
      success: true,
      data: {
        user: userWithoutPassword,
        token
      }
    };
  },

  async register(userData) {
    await delay(1000);

    // Check if user already exists
    const existingUser = MOCK_USERS.find(u => u.email === userData.email);
    if (existingUser) {
      return {
        success: false,
        message: 'User with this email already exists'
      };
    }

    // Create new user
    const newUser = {
      id: `user_${Date.now()}`,
      email: userData.email,
      password: userData.password,
      role: userData.role || 'user',
      firstName: userData.firstName,
      lastName: userData.lastName,
      createdAt: new Date().toISOString(),
      isActive: true,
      avatar: null
    };

    MOCK_USERS.push(newUser);

    const token = generateToken(newUser);
    const { password, ...userWithoutPassword } = newUser;

    return {
      success: true,
      data: {
        user: userWithoutPassword,
        token
      }
    };
  },

  async validateToken(token) {
    await delay(200);
    const user = validateToken(token);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  },

  async refreshToken(token) {
    await delay(200);
    const user = validateToken(token);
    if (user) {
      const newToken = generateToken(user);
      const { password, ...userWithoutPassword } = user;
      return {
        success: true,
        data: {
          user: userWithoutPassword,
          token: newToken
        }
      };
    }
    return {
      success: false,
      message: 'Invalid token'
    };
  },

  async updateProfile(userId, updateData) {
    await delay(500);
    
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return {
        success: false,
        message: 'User not found'
      };
    }

    MOCK_USERS[userIndex] = {
      ...MOCK_USERS[userIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    const { password, ...userWithoutPassword } = MOCK_USERS[userIndex];
    
    return {
      success: true,
      data: userWithoutPassword
    };
  },

  async changePassword(userId, currentPassword, newPassword) {
    await delay(500);
    
    const user = MOCK_USERS.find(u => u.id === userId);
    if (!user) {
      return {
        success: false,
        message: 'User not found'
      };
    }

    if (user.password !== currentPassword) {
      return {
        success: false,
        message: 'Current password is incorrect'
      };
    }

    user.password = newPassword;
    user.updatedAt = new Date().toISOString();

    return {
      success: true,
      message: 'Password updated successfully'
    };
  },

  // Admin functions
  async getAllUsers() {
    await delay(300);
    return {
      success: true,
      data: MOCK_USERS.map(({ password, ...user }) => user)
    };
  },

  async updateUserRole(userId, newRole) {
    await delay(300);
    
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return {
        success: false,
        message: 'User not found'
      };
    }

    MOCK_USERS[userIndex].role = newRole;
    MOCK_USERS[userIndex].updatedAt = new Date().toISOString();

    const { password, ...userWithoutPassword } = MOCK_USERS[userIndex];
    
    return {
      success: true,
      data: userWithoutPassword
    };
  },

  async deactivateUser(userId) {
    await delay(300);
    
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return {
        success: false,
        message: 'User not found'
      };
    }

    MOCK_USERS[userIndex].isActive = false;
    MOCK_USERS[userIndex].updatedAt = new Date().toISOString();

    return {
      success: true,
      message: 'User deactivated successfully'
    };
  }
};