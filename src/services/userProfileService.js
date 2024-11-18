import { db, storage } from '../firebase/config';
import { doc, updateDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

export const userProfileService = {
  // Create/Update profile
  async updateProfile(userId, profileData) {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      profile: profileData,
      updatedAt: new Date().toISOString(),
    });
    return profileData;
  },

  // Get profile
  async getProfile(userId) {
    const userRef = doc(db, 'users', userId);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  },

  // Delete profile
  async deleteProfile(userId) {
    const userRef = doc(db, 'users', userId);
    await deleteDoc(userRef);
  },

  // Upload profile image
  async uploadProfileImage(userId, file) {
    const storageRef = ref(storage, `profiles/${userId}/avatar`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      'profile.photoURL': url,
    });
    
    return url;
  },

  // Upload document
  async uploadDocument(userId, documentType, file) {
    const storageRef = ref(storage, `documents/${userId}/${documentType}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      [`profile.documents.${documentType}`]: url,
    });
    
    return url;
  },

  // Delete document
  async deleteDocument(userId, documentType) {
    const storageRef = ref(storage, `documents/${userId}/${documentType}`);
    await deleteObject(storageRef);
    
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      [`profile.documents.${documentType}`]: null,
    });
  }
}; 