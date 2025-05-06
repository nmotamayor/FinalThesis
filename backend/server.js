const express = require('express');
const cors = require('cors');

const credentialsRoutes = require('./routes/credentials');
//const mockProofsRoutes = require('./routes/mockProofs'); // Use mock-proofs instead
const fixedProofsRoutes = require('./routes/fixed-proofs');
const app = express();

app.use(cors());
app.use(express.json());

// Health check route
app.get('/', (req, res) => {
  res.send('HealthID Backend is running!');
});
  
app.use('/api/credentials', credentialsRoutes);
//app.use('/api/proofs', mockProofsRoutes); // Use mock-proofs routes
app.use('/api/proofs', fixedProofsRoutes); // Use  fixed proofs route
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));