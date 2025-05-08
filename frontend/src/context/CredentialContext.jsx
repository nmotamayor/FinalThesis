/**
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import axios from 'axios';

// Create context
const CredentialContext = createContext();

// Context provider component
export const CredentialProvider = ({ children }) => {
  const { address, isConnected } = useAccount();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Load credentials when wallet connects or address changes
  useEffect(() => {
    if (isConnected && address) {
      fetchCredentials();
    } else {
      setCredentials([]);
      setLoading(false);
    }
  }, [isConnected, address]);
  
  // Function to fetch credentials from API
  const fetchCredentials = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`http://localhost:5000/api/credentials/list/${address}`);
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to load credentials');
      }
      
      setCredentials(response.data.credentials || []);
    } catch (err) {
      console.error('Error loading credentials:', err);
      setError(err.message || 'An error occurred while loading credentials');
      setCredentials([]);
    } finally {
      setLoading(false);
    }
  };
  
  // Function to revoke a credential
  const revokeCredential = async (claimHash) => {
    try {
      // Call your API to revoke the credential
      const response = await axios.post(`http://localhost:5000/api/credentials/revoke`, {
        userAddress: address,
        claimHash
      });
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to revoke credential');
      }
      
      // Update local state
      setCredentials(prev => 
        prev.map(cred => 
          cred.claimHash === claimHash ? { ...cred, revoked: true } : cred
        )
      );
      
      return { success: true };
    } catch (err) {
      console.error('Error revoking credential:', err);
      return { 
        success: false, 
        error: err.message || 'An error occurred while revoking the credential'
      };
    }
  };
  
  // Function to add a credential (after issuing on blockchain)
  const addCredential = (newCredential) => {
    setCredentials(prev => [...prev, newCredential]);
  };
  
  // Create context value object
  const contextValue = {
    credentials,
    loading,
    error,
    fetchCredentials,
    revokeCredential,
    addCredential
  };
  
  return (
    <CredentialContext.Provider value={contextValue}>
      {children}
    </CredentialContext.Provider>
  );
};

// Custom hook to use credential context
export const useCredentials = () => {
  const context = useContext(CredentialContext);
  
  if (!context) {
    throw new Error('useCredentials must be used within a CredentialProvider');
  }
  
  return context;
};

export default CredentialContext;

*/