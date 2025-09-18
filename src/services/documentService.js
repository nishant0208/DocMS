// Mock documents data
let MOCK_DOCUMENTS = [
  {
    id: 'doc1',
    name: 'Project Proposal.pdf',
    type: 'application/pdf',
    size: 2048576,
    ownerId: 'user1',
    ownerName: 'John Doe',
    category: 'Work',
    uploadDate: new Date('2024-03-01').toISOString(),
    description: 'Q1 Project proposal document',
    tags: ['proposal', 'q1', 'project'],
    filePath: '/uploads/doc1.pdf',
    isPublic: false
  },
  {
    id: 'doc2',
    name: 'Meeting Notes.docx',
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    size: 1024000,
    ownerId: 'user2',
    ownerName: 'Jane Smith',
    category: 'Work',
    uploadDate: new Date('2024-03-05').toISOString(),
    description: 'Weekly team meeting notes',
    tags: ['meeting', 'notes', 'team'],
    filePath: '/uploads/doc2.docx',
    isPublic: false
  },
  {
    id: 'doc3',
    name: 'Personal Resume.pdf',
    type: 'application/pdf',
    size: 512000,
    ownerId: 'user1',
    ownerName: 'John Doe',
    category: 'Personal',
    uploadDate: new Date('2024-03-10').toISOString(),
    description: 'Updated resume for job applications',
    tags: ['resume', 'personal', 'career'],
    filePath: '/uploads/doc3.pdf',
    isPublic: false
  }
];

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const documentService = {
  async getAllDocuments(filters = {}) {
    await delay(300);
    
    let filteredDocs = [...MOCK_DOCUMENTS];
    
    // Apply filters
    if (filters.ownerId) {
      filteredDocs = filteredDocs.filter(doc => doc.ownerId === filters.ownerId);
    }
    
    if (filters.category) {
      filteredDocs = filteredDocs.filter(doc => doc.category === filters.category);
    }
    
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredDocs = filteredDocs.filter(doc =>
        doc.name.toLowerCase().includes(searchTerm) ||
        doc.description.toLowerCase().includes(searchTerm) ||
        doc.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }
    
    if (filters.tags && filters.tags.length > 0) {
      filteredDocs = filteredDocs.filter(doc =>
        filters.tags.some(tag => doc.tags.includes(tag))
      );
    }
    
    // Sort by upload date (newest first)
    filteredDocs.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
    
    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedDocs = filteredDocs.slice(startIndex, endIndex);
    
    return {
      success: true,
      data: {
        documents: paginatedDocs,
        total: filteredDocs.length,
        page,
        totalPages: Math.ceil(filteredDocs.length / limit)
      }
    };
  },

  async getDocumentById(id) {
    await delay(200);
    
    const document = MOCK_DOCUMENTS.find(doc => doc.id === id);
    
    if (!document) {
      return {
        success: false,
        message: 'Document not found'
      };
    }
    
    return {
      success: true,
      data: document
    };
  },

  async uploadDocument(documentData) {
    await delay(1500); // Simulate upload time
    
    const newDocument = {
      id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: documentData.name,
      type: documentData.type,
      size: documentData.size,
      ownerId: documentData.ownerId,
      ownerName: this.getUserName(documentData.ownerId),
      category: documentData.category,
      uploadDate: new Date().toISOString(),
      description: documentData.description || '',
      tags: documentData.tags || [],
      filePath: `/uploads/${documentData.name}`,
      isPublic: documentData.category === 'Public'
    };
    
    MOCK_DOCUMENTS.push(newDocument);
    
    return {
      success: true,
      data: newDocument,
      message: 'Document uploaded successfully'
    };
  },

  async updateDocument(id, updateData) {
    await delay(500);
    
    const documentIndex = MOCK_DOCUMENTS.findIndex(doc => doc.id === id);
    
    if (documentIndex === -1) {
      return {
        success: false,
        message: 'Document not found'
      };
    }
    
    MOCK_DOCUMENTS[documentIndex] = {
      ...MOCK_DOCUMENTS[documentIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    
    return {
      success: true,
      data: MOCK_DOCUMENTS[documentIndex],
      message: 'Document updated successfully'
    };
  },

  async deleteDocument(id) {
    await delay(300);
    
    const documentIndex = MOCK_DOCUMENTS.findIndex(doc => doc.id === id);
    
    if (documentIndex === -1) {
      return {
        success: false,
        message: 'Document not found'
      };
    }
    
    const deletedDocument = MOCK_DOCUMENTS[documentIndex];
    MOCK_DOCUMENTS.splice(documentIndex, 1);
    
    return {
      success: true,
      data: deletedDocument,
      message: 'Document deleted successfully'
    };
  },

  async downloadDocument(id) {
    await delay(200);
    
    const document = MOCK_DOCUMENTS.find(doc => doc.id === id);
    
    if (!document) {
      return {
        success: false,
        message: 'Document not found'
      };
    }
    
    // In a real app, this would return a download URL or trigger download
    return {
      success: true,
      data: {
        url: document.filePath,
        filename: document.name,
        type: document.type
      },
      message: 'Download initiated'
    };
  },

  async shareDocument(id, shareData) {
    await delay(300);
    
    const document = MOCK_DOCUMENTS.find(doc => doc.id === id);
    
    if (!document) {
      return {
        success: false,
        message: 'Document not found'
      };
    }
    
    // Generate a shareable link (mock)
    const shareLink = `${window.location.origin}/shared/${id}?token=${Math.random().toString(36).substr(2, 20)}`;
    
    return {
      success: true,
      data: {
        shareLink,
        expiresAt: shareData.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        permissions: shareData.permissions || 'view'
      },
      message: 'Share link generated successfully'
    };
  },

  async getDocumentStats(userId = null) {
    await delay(200);
    
    let documents = MOCK_DOCUMENTS;
    
    if (userId) {
      documents = documents.filter(doc => doc.ownerId === userId);
    }
    
    const stats = {
      total: documents.length,
      totalSize: documents.reduce((sum, doc) => sum + doc.size, 0),
      byCategory: documents.reduce((acc, doc) => {
        acc[doc.category] = (acc[doc.category] || 0) + 1;
        return acc;
      }, {}),
      byType: documents.reduce((acc, doc) => {
        const type = this.getFileTypeCategory(doc.type);
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {}),
      recentUploads: documents
        .filter(doc => {
          const uploadDate = new Date(doc.uploadDate);
          const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          return uploadDate > weekAgo;
        }).length
    };
    
    return {
      success: true,
      data: stats
    };
  },

  async searchDocuments(query, filters = {}) {
    await delay(400);
    
    const searchTerm = query.toLowerCase();
    let results = MOCK_DOCUMENTS.filter(doc => {
      const matchesSearch = 
        doc.name.toLowerCase().includes(searchTerm) ||
        doc.description.toLowerCase().includes(searchTerm) ||
        doc.tags.some(tag => tag.toLowerCase().includes(searchTerm)) ||
        doc.ownerName.toLowerCase().includes(searchTerm);
      
      if (!matchesSearch) return false;
      
      // Apply additional filters
      if (filters.category && doc.category !== filters.category) return false;
      if (filters.ownerId && doc.ownerId !== filters.ownerId) return false;
      if (filters.dateFrom && new Date(doc.uploadDate) < new Date(filters.dateFrom)) return false;
      if (filters.dateTo && new Date(doc.uploadDate) > new Date(filters.dateTo)) return false;
      
      return true;
    });
    
    // Sort by relevance (simple implementation)
    results.sort((a, b) => {
      const aScore = this.calculateRelevanceScore(a, searchTerm);
      const bScore = this.calculateRelevanceScore(b, searchTerm);
      return bScore - aScore;
    });
    
    return {
      success: true,
      data: {
        query,
        results,
        total: results.length
      }
    };
  },

  // Helper methods
  getUserName(userId) {
    const userNames = {
      'admin1': 'System Administrator',
      'user1': 'John Doe',
      'user2': 'Jane Smith'
    };
    return userNames[userId] || 'Unknown User';
  },

  getFileTypeCategory(mimeType) {
    if (mimeType.includes('pdf')) return 'PDF';
    if (mimeType.includes('word') || mimeType.includes('document')) return 'Document';
    if (mimeType.includes('text')) return 'Text';
    if (mimeType.includes('image')) return 'Image';
    if (mimeType.includes('video')) return 'Video';
    if (mimeType.includes('audio')) return 'Audio';
    return 'Other';
  },

  calculateRelevanceScore(document, searchTerm) {
    let score = 0;
    
    // Name matches are most important
    if (document.name.toLowerCase().includes(searchTerm)) score += 10;
    
    // Description matches
    if (document.description.toLowerCase().includes(searchTerm)) score += 5;
    
    // Tag matches
    document.tags.forEach(tag => {
      if (tag.toLowerCase().includes(searchTerm)) score += 3;
    });
    
    // Owner name matches
    if (document.ownerName.toLowerCase().includes(searchTerm)) score += 2;
    
    // Recent documents get slight boost
    const daysSinceUpload = (Date.now() - new Date(document.uploadDate).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceUpload < 7) score += 1;
    
    return score;
  },

  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
};