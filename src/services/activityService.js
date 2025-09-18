// Mock activities data
let MOCK_ACTIVITIES = [
  {
    id: 'act1',
    userId: 'user1',
    userName: 'John Doe',
    userRole: 'user',
    action: 'LOGIN',
    resourceType: 'USER',
    resourceId: 'user1',
    resourceName: 'User Account',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    details: 'User logged in successfully',
    severity: 'info'
  },
  {
    id: 'act2',
    userId: 'user1',
    userName: 'John Doe',
    userRole: 'user',
    action: 'UPLOAD',
    resourceType: 'DOCUMENT',
    resourceId: 'doc1',
    resourceName: 'Project Proposal.pdf',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    details: 'Uploaded document: Project Proposal.pdf (2.0 MB)',
    severity: 'info'
  },
  {
    id: 'act3',
    userId: 'admin1',
    userName: 'System Administrator',
    userRole: 'admin',
    action: 'VIEW_ALL_DOCUMENTS',
    resourceType: 'SYSTEM',
    resourceId: 'system',
    resourceName: 'Document Management System',
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    ipAddress: '192.168.1.50',
    userAgent: 'Mozilla/5.0 (macOS; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    details: 'Admin accessed all system documents',
    severity: 'info'
  },
  {
    id: 'act4',
    userId: 'user2',
    userName: 'Jane Smith',
    userRole: 'user',
    action: 'DOWNLOAD',
    resourceType: 'DOCUMENT',
    resourceId: 'doc2',
    resourceName: 'Meeting Notes.docx',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutes ago
    ipAddress: '192.168.1.105',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    details: 'Downloaded document: Meeting Notes.docx',
    severity: 'info'
  }
];

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const activityService = {
  async getAllActivities(filters = {}) {
    await delay(300);
    
    let filteredActivities = [...MOCK_ACTIVITIES];
    
    // Apply filters
    if (filters.userId) {
      filteredActivities = filteredActivities.filter(activity => activity.userId === filters.userId);
    }
    
    if (filters.action) {
      filteredActivities = filteredActivities.filter(activity => activity.action === filters.action);
    }
    
    if (filters.resourceType) {
      filteredActivities = filteredActivities.filter(activity => activity.resourceType === filters.resourceType);
    }
    
    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      filteredActivities = filteredActivities.filter(activity => 
        new Date(activity.timestamp) >= fromDate
      );
    }
    
    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      toDate.setHours(23, 59, 59, 999); // End of day
      filteredActivities = filteredActivities.filter(activity => 
        new Date(activity.timestamp) <= toDate
      );
    }
    
    if (filters.severity) {
      filteredActivities = filteredActivities.filter(activity => activity.severity === filters.severity);
    }
    
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredActivities = filteredActivities.filter(activity =>
        activity.userName.toLowerCase().includes(searchTerm) ||
        activity.action.toLowerCase().includes(searchTerm) ||
        activity.resourceName.toLowerCase().includes(searchTerm) ||
        activity.details.toLowerCase().includes(searchTerm)
      );
    }
    
    // Sort by timestamp (newest first)
    filteredActivities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedActivities = filteredActivities.slice(startIndex, endIndex);
    
    return {
      success: true,
      data: {
        activities: paginatedActivities,
        total: filteredActivities.length,
        page,
        totalPages: Math.ceil(filteredActivities.length / limit)
      }
    };
  },

  async getUserActivities(userId, filters = {}) {
    await delay(200);
    
    return this.getAllActivities({ ...filters, userId });
  },

  async logActivity(activityData) {
    await delay(100);
    
    // Get current user info (in a real app, this would come from the authenticated user)
    const user = this.getCurrentUser(activityData.userId);
    
    const newActivity = {
      id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      userId: activityData.userId || 'system',
      userName: user?.name || 'System',
      userRole: user?.role || 'system',
      action: activityData.action,
      resourceType: activityData.resourceType,
      resourceId: activityData.resourceId,
      resourceName: activityData.resourceName || 'Unknown Resource',
      timestamp: new Date().toISOString(),
      ipAddress: activityData.ipAddress || this.getClientIP(),
      userAgent: activityData.userAgent || navigator.userAgent,
      details: activityData.details,
      severity: activityData.severity || this.getSeverityFromAction(activityData.action)
    };
    
    MOCK_ACTIVITIES.unshift(newActivity); // Add to beginning
    
    // Keep only last 1000 activities to prevent memory issues
    if (MOCK_ACTIVITIES.length > 1000) {
      MOCK_ACTIVITIES = MOCK_ACTIVITIES.slice(0, 1000);
    }
    
    return {
      success: true,
      data: newActivity
    };
  },

  async getActivityStats(userId = null) {
    await delay(200);
    
    let activities = MOCK_ACTIVITIES;
    
    if (userId) {
      activities = activities.filter(activity => activity.userId === userId);
    }
    
    // Get activities from last 24 hours
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentActivities = activities.filter(activity => 
      new Date(activity.timestamp) > last24Hours
    );
    
    // Get activities from last 7 days
    const last7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weeklyActivities = activities.filter(activity => 
      new Date(activity.timestamp) > last7Days
    );
    
    const stats = {
      total: activities.length,
      last24Hours: recentActivities.length,
      last7Days: weeklyActivities.length,
      byAction: activities.reduce((acc, activity) => {
        acc[activity.action] = (acc[activity.action] || 0) + 1;
        return acc;
      }, {}),
      byResourceType: activities.reduce((acc, activity) => {
        acc[activity.resourceType] = (acc[activity.resourceType] || 0) + 1;
        return acc;
      }, {}),
      bySeverity: activities.reduce((acc, activity) => {
        acc[activity.severity] = (acc[activity.severity] || 0) + 1;
        return acc;
      }, {}),
      topUsers: this.getTopUsers(activities),
      recentActions: recentActivities.slice(0, 10)
    };
    
    return {
      success: true,
      data: stats
    };
  },

  async deleteActivity(activityId) {
    await delay(200);
    
    const activityIndex = MOCK_ACTIVITIES.findIndex(activity => activity.id === activityId);
    
    if (activityIndex === -1) {
      return {
        success: false,
        message: 'Activity not found'
      };
    }
    
    const deletedActivity = MOCK_ACTIVITIES[activityIndex];
    MOCK_ACTIVITIES.splice(activityIndex, 1);
    
    return {
      success: true,
      data: deletedActivity,
      message: 'Activity deleted successfully'
    };
  },

  async exportActivities(filters = {}) {
    await delay(500);
    
    const result = await this.getAllActivities({ ...filters, limit: 10000 });
    
    if (!result.success) {
      return result;
    }
    
    // Convert to CSV format
    const csvHeaders = [
      'Timestamp',
      'User',
      'Role',
      'Action',
      'Resource Type',
      'Resource Name',
      'Details',
      'IP Address',
      'Severity'
    ];
    
    const csvRows = result.data.activities.map(activity => [
      new Date(activity.timestamp).toLocaleString(),
      activity.userName,
      activity.userRole,
      activity.action,
      activity.resourceType,
      activity.resourceName,
      activity.details,
      activity.ipAddress,
      activity.severity
    ]);
    
    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    return {
      success: true,
      data: {
        content: csvContent,
        filename: `activity_log_${new Date().toISOString().split('T')[0]}.csv`,
        mimeType: 'text/csv'
      }
    };
  },

  // Helper methods
  getCurrentUser(userId) {
    const users = {
      'admin1': { name: 'System Administrator', role: 'admin' },
      'user1': { name: 'John Doe', role: 'user' },
      'user2': { name: 'Jane Smith', role: 'user' }
    };
    return users[userId];
  },

  getClientIP() {
    // In a real app, this would be provided by the server
    return '192.168.1.' + Math.floor(Math.random() * 255);
  },

  getSeverityFromAction(action) {
    const severityMap = {
      'LOGIN': 'info',
      'LOGOUT': 'info',
      'REGISTER': 'info',
      'UPLOAD': 'info',
      'DOWNLOAD': 'info',
      'VIEW': 'info',
      'EDIT': 'warning',
      'DELETE': 'error',
      'SHARE': 'warning',
      'ADMIN_ACTION': 'warning',
      'SECURITY_EVENT': 'error',
      'SYSTEM_ERROR': 'error'
    };
    return severityMap[action] || 'info';
  },

  getTopUsers(activities) {
    const userCounts = activities.reduce((acc, activity) => {
      const key = activity.userId;
      if (!acc[key]) {
        acc[key] = {
          userId: activity.userId,
          userName: activity.userName,
          userRole: activity.userRole,
          count: 0
        };
      }
      acc[key].count++;
      return acc;
    }, {});
    
    return Object.values(userCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  },

  formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} days ago`;
    
    return date.toLocaleDateString();
  },

  getActionIcon(action) {
    const iconMap = {
      'LOGIN': '🔐',
      'LOGOUT': '🚪',
      'REGISTER': '👤',
      'UPLOAD': '📤',
      'DOWNLOAD': '📥',
      'VIEW': '👁️',
      'EDIT': '✏️',
      'DELETE': '🗑️',
      'SHARE': '🔗',
      'ADMIN_ACTION': '⚙️',
      'SECURITY_EVENT': '🚨',
      'SYSTEM_ERROR': '❌'
    };
    return iconMap[action] || '📋';
  },

  getActionColor(action) {
    const colorMap = {
      'LOGIN': 'text-green-600',
      'LOGOUT': 'text-gray-600',
      'REGISTER': 'text-blue-600',
      'UPLOAD': 'text-blue-600',
      'DOWNLOAD': 'text-indigo-600',
      'VIEW': 'text-gray-600',
      'EDIT': 'text-yellow-600',
      'DELETE': 'text-red-600',
      'SHARE': 'text-purple-600',
      'ADMIN_ACTION': 'text-orange-600',
      'SECURITY_EVENT': 'text-red-600',
      'SYSTEM_ERROR': 'text-red-600'
    };
    return colorMap[action] || 'text-gray-600';
  }
};