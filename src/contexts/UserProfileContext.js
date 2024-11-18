import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { userProfileService } from '../services/userProfileService';

const UserProfileContext = createContext();

export const useUserProfile = () => useContext(UserProfileContext);

export const UserProfileProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (currentUser) {
      loadProfile();
    }
  }, [currentUser]);

  const loadProfile = async () => {
    try {
      const data = await userProfileService.getProfile(currentUser.uid);
      setProfile(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const updatedProfile = await userProfileService.updateProfile(
        currentUser.uid,
        profileData
      );
      setProfile(updatedProfile);
      return updatedProfile;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteProfile = async () => {
    try {
      await userProfileService.deleteProfile(currentUser.uid);
      setProfile(null);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const uploadProfileImage = async (file) => {
    try {
      const url = await userProfileService.uploadProfileImage(currentUser.uid, file);
      setProfile(prev => ({
        ...prev,
        photoURL: url
      }));
      return url;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const uploadDocument = async (documentType, file) => {
    try {
      const url = await userProfileService.uploadDocument(
        currentUser.uid,
        documentType,
        file
      );
      setProfile(prev => ({
        ...prev,
        documents: {
          ...prev.documents,
          [documentType]: url
        }
      }));
      return url;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteDocument = async (documentType) => {
    try {
      await userProfileService.deleteDocument(currentUser.uid, documentType);
      setProfile(prev => ({
        ...prev,
        documents: {
          ...prev.documents,
          [documentType]: null
        }
      }));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const value = {
    profile,
    loading,
    error,
    updateProfile,
    deleteProfile,
    uploadProfileImage,
    uploadDocument,
    deleteDocument,
    refreshProfile: loadProfile,
  };

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
}; 