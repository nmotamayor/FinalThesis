/**import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import { useAccount } from 'wagmi';
import axios from 'axios';

// Create context
const CredentialContext = createContext(null);

// Create the hook first (before the provider)
export const useCredentials = () => {
  const context = useContext(CredentialContext);
  
  if (!context) {
    throw new Error('useCredentials must be used within a CredentialProvider');
  }
  
  return context;
};

// Context provider component
export const CredentialProvider = ({ children }) => {
  const { address, isConnected } = useAccount();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Use a ref to track if we've fetched for this address
  const fetchedAddressRef = useRef(null);
  
  // Load credentials when wallet connects or address changes
  useEffect(() => {
    // Only fetch if:
    // 1. We're connected
    // 2. We have an address
    // 3. We haven't fetched for this address yet OR we explicitly want to refetch
    if (isConnected && address && fetchedAddressRef.current !== address) {
      fetchedAddressRef.current = address;
      fetchCredentials();
    } else if (!isConnected) {
      // Reset if disconnected
      setCredentials([]);
      fetchedAddressRef.current = null;
    }
  }, [isConnected, address]);
  
  // Function to fetch credentials from API
  const fetchCredentials = async () => {
    if (!address) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`http://localhost:5000/api/credentials/list/${address}`);
      
      if (response.data && response.data.success) {
        setCredentials(response.data.credentials || []);
      } else {
        throw new Error(response.data?.message || 'Failed to load credentials');
      }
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
      
      if (response.data && response.data.success) {
        // Update local state
        setCredentials(prev => 
          prev.map(cred => 
            cred.claimHash === claimHash ? { ...cred, revoked: true } : cred
          )
        );
        
        return { success: true };
      } else {
        throw new Error(response.data?.message || 'Failed to revoke credential');
      }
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
  
  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    credentials,
    loading,
    error,
    fetchCredentials,
    revokeCredential,
    addCredential
  }), [credentials, loading, error]);
  
  return (
    <CredentialContext.Provider value={contextValue}>
      {children}
    </CredentialContext.Provider>
  );
};

// Export context
export { CredentialContext }; */