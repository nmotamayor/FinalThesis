// backend/server.js

const express = require('express');
const cors = require('cors');

const credentialsRoutes = require('./routes/credentials');
const fixedProofsRoutes = require('./routes/fixed-proofs');

const app = express();

// Configure CORS to allow requests from frontend
const corsOptions = {
  origin: 'http://localhost:5173', // Frontend's address
  optionsSuccessStatus: 200 // For legacy browser support
};

app.use(cors(corsOptions));


app.use(express.json());

// Health check route
app.get('/', (req, res) => {
  res.send('HealthID Backend is running!');
});
  
app.use('/api/credentials', credentialsRoutes);
app.use('/api/proofs', fixedProofsRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));