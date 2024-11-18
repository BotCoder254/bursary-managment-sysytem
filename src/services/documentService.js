import { storage } from '../firebase/config';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { notificationService } from './notificationService';

export const documentService = {
  async uploadDocument(userId, bursaryId, docType, file, onProgress) {
    const storageRef = ref(storage, `applications/${userId}/${bursaryId}/${docType}`);
    const uploadTask = uploadBytes(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          if (onProgress) onProgress(progress);
        },
        (error) => {
          notificationService.error('Upload failed', error.message);
          reject(error);
        },
        async () => {
          try {
            const url = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(url);
          } catch (error) {
            notificationService.error('Error getting download URL', error.message);
            reject(error);
          }
        }
      );
    });
  },

  async uploadTemplate(file) {
    try {
      const storageRef = ref(storage, `templates/${file.name}`);
      await uploadBytes(storageRef, file);
      return getDownloadURL(storageRef);
    } catch (error) {
      notificationService.error('Error uploading template', error.message);
      throw error;
    }
  },

  async getDocumentUrl(path) {
    try {
      const storageRef = ref(storage, path);
      return getDownloadURL(storageRef);
    } catch (error) {
      notificationService.error('Error getting document URL', error.message);
      throw error;
    }
  },

  async deleteDocument(path) {
    try {
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
      notificationService.success('Document deleted successfully');
    } catch (error) {
      notificationService.error('Error deleting document', error.message);
      throw error;
    }
  },

  getFileExtension(filename) {
    return filename.split('.').pop().toLowerCase();
  },

  validateFileType(file, allowedTypes) {
    const fileType = this.getFileExtension(file.name);
    return allowedTypes.includes(fileType.toLowerCase());
  },

  validateFileSize(file, maxSizeMB) {
    const fileSizeMB = file.size / (1024 * 1024);
    return fileSizeMB <= maxSizeMB;
  }
}; 