require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quizzes');
const dashboardRoutes = require('./routes/dashboards');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/custom-dashboard', dashboardRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Platform Backend Active' });
});

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB');
  app.listen(port, () => {
    console.log(`🚀 API Server running on port ${port}`);
  });
})
.catch(err => {
  console.error('❌ Failed to connect to MongoDB', err);
});
