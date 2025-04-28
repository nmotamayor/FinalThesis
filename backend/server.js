const express = require('express');
const cors = require('cors');

const credentialsRoutes = require('./routes/credentials');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('✅ HealthID Backend is running!');
});

// Health check route
app.get('/', (req, res) => {
    res.send('✅ HealthID Backend is running!');
  });
  
app.use('/api/credentials', credentialsRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
