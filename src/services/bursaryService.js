import { db } from '../firebase/config';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc, 
  orderBy 
} from 'firebase/firestore';
import { notificationService } from './notificationService';

export const bursaryService = {
  async fetchBursaries(filters = {}) {
    try {
      let q = query(collection(db, 'bursaries'), where('status', '==', 'active'));

      if (filters.field && filters.field !== 'all') {
        q = query(q, where('field', '==', filters.field));
      }

      if (filters.academicLevel && filters.academicLevel !== 'all') {
        q = query(q, where('academicLevel', '==', filters.academicLevel));
      }

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      notificationService.error('Error fetching bursaries', error.message);
      throw error;
    }
  },

  async submitApplication(bursaryId, applicationData) {
    try {
      const applicationRef = await addDoc(collection(db, 'applications'), {
        ...applicationData,
        status: 'pending',
        submittedAt: new Date().toISOString(),
      });

      notificationService.success('Application submitted successfully');
      return applicationRef.id;
    } catch (error) {
      notificationService.error('Error submitting application', error.message);
      throw error;
    }
  },

  async fetchUserApplications(userId) {
    try {
      const q = query(
        collection(db, 'applications'),
        where('userId', '==', userId),
        orderBy('submittedAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      notificationService.error('Error fetching applications', error.message);
      throw error;
    }
  },

  async updateApplicationStatus(applicationId, status, feedback) {
    try {
      await updateDoc(doc(db, 'applications', applicationId), {
        status,
        feedback,
        updatedAt: new Date().toISOString()
      });

      notificationService.success('Application status updated');
    } catch (error) {
      notificationService.error('Error updating application', error.message);
      throw error;
    }
  },

  async createBursary(bursaryData) {
    try {
      const bursaryWithDefaults = {
        name: '',
        description: '',
        amount: 0,
        deadline: '',
        field: '',
        academicLevel: '',
        maxApplicants: 0,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        requiredDocuments: [],
        eligibilityCriteria: [],
        applicationStages: [
          {
            name: 'Document Submission',
            order: 1,
            required: true
          },
          {
            name: 'Application Review',
            order: 2,
            required: true
          },
          {
            name: 'Financial Assessment',
            order: 3,
            required: true
          },
          {
            name: 'Final Decision',
            order: 4,
            required: true
          }
        ],
        questions: [],
        applicationsCount: 0,
        ...bursaryData
      };

      const docRef = await addDoc(collection(db, 'bursaries'), bursaryWithDefaults);
      
      notificationService.success('Bursary created successfully');
      return docRef.id;
    } catch (error) {
      notificationService.error('Error creating bursary', error.message);
      throw error;
    }
  }
}; 