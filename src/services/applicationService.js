import { db } from '../firebase/config';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc, 
  orderBy,
  increment 
} from 'firebase/firestore';
import { notificationService } from './notificationService';
import { documentService } from './documentService';

export const applicationService = {
  async submitApplication(bursaryId, userId, applicationData) {
    try {
      // Create application document
      const applicationRef = await addDoc(collection(db, 'applications'), {
        bursaryId,
        userId,
        status: 'pending',
        currentStage: 1,
        submittedAt: new Date().toISOString(),
        ...applicationData
      });

      // Update bursary applications count
      await updateDoc(doc(db, 'bursaries', bursaryId), {
        applicationsCount: increment(1)
      });

      notificationService.success('Application submitted successfully');
      return applicationRef.id;
    } catch (error) {
      notificationService.error('Error submitting application', error.message);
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
      notificationService.error('Error updating status', error.message);
      throw error;
    }
  },

  async updateApplicationStage(applicationId, stage, notes) {
    try {
      await updateDoc(doc(db, 'applications', applicationId), {
        currentStage: stage,
        [`stageNotes.${stage}`]: notes,
        updatedAt: new Date().toISOString()
      });

      notificationService.success('Application stage updated');
    } catch (error) {
      notificationService.error('Error updating stage', error.message);
      throw error;
    }
  },

  async getApplicationDetails(applicationId) {
    try {
      const docRef = doc(db, 'applications', applicationId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...docSnap.data()
        };
      }
      
      throw new Error('Application not found');
    } catch (error) {
      notificationService.error('Error fetching application details', error.message);
      throw error;
    }
  },

  async getUserApplications(userId) {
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

  async getBursaryApplications(bursaryId) {
    try {
      const q = query(
        collection(db, 'applications'),
        where('bursaryId', '==', bursaryId),
        orderBy('submittedAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      notificationService.error('Error fetching bursary applications', error.message);
      throw error;
    }
  }
}; 