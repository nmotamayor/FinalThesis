import { useState } from 'react';

export default function Verify() {
  const [userAddress, setUserAddress] = useState('');
  const [credentials, setCredentials] = useState([]);

  async function handleFetch() {
    const res = await fetch(`http://localhost:5000/api/credentials/list/${userAddress}`);
    const data = await res.json();
    if (data.success) setCredentials(data.credentials);
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Verify Credentials</h2>
      <input
        type="text"
        placeholder="Enter user address"
        value={userAddress}
        onChange={(e) => setUserAddress(e.target.value)}
        className="border p-2 w-full max-w-md"
      />
      <button onClick={handleFetch} className="bg-blue-500 text-white px-4 py-2 mt-2 rounded">
        Fetch Credentials
      </button>

      <div className="mt-4">
        {credentials.map((cred, i) => (
          <div key={i} className="border p-2 mb-2 rounded">
            <p><b>Type:</b> {cred.claimType}</p>
            <p><b>Issuer:</b> {cred.issuer}</p>
            <p><b>Hash:</b> {cred.claimHash}</p>
            <p><b>Revoked:</b> {cred.revoked ? 'Yes' : 'No'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}