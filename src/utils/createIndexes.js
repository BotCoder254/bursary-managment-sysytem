import { db } from '../firebase/config';
import { collection } from 'firebase/firestore';

export const createRequiredIndexes = async () => {
  try {
    const bursariesRef = collection(db, 'bursaries');
    
    // Create composite indexes
    await Promise.all([
      // Index for active bursaries sorted by creation date
      bursariesRef._firestore._createIndex({
        collectionId: 'bursaries',
        fields: [
          { fieldPath: 'status', mode: 'ASCENDING' },
          { fieldPath: 'createdAt', mode: 'DESCENDING' }
        ]
      }),
      
      // Index for filtering by field and status
      bursariesRef._firestore._createIndex({
        collectionId: 'bursaries',
        fields: [
          { fieldPath: 'field', mode: 'ASCENDING' },
          { fieldPath: 'status', mode: 'ASCENDING' },
          { fieldPath: 'createdAt', mode: 'DESCENDING' }
        ]
      }),
      
      // Index for filtering by academic level and status
      bursariesRef._firestore._createIndex({
        collectionId: 'bursaries',
        fields: [
          { fieldPath: 'academicLevel', mode: 'ASCENDING' },
          { fieldPath: 'status', mode: 'ASCENDING' },
          { fieldPath: 'createdAt', mode: 'DESCENDING' }
        ]
      })
    ]);

    console.log('Indexes created successfully');
  } catch (error) {
    console.error('Error creating indexes:', error);
  }
}; 