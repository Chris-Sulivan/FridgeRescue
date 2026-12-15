import './config/env.js';
import mongoose from 'mongoose';
import app from './express.js';

import categoryRouter from './routes/categoryRoutes.js';
import unitRouter from './routes/unitsRoutes.js';
import foodItemRouter from './routes/fooditemRoutes.js';
import authRouter from './routes/authRoutes.js';

// MongoDB configuration
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

let connectionPromise;

function connectDB() {
  if (!MONGO_URI) {
    throw new Error('MONGO_URI is not defined');
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(MONGO_URI)
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
}

// Ensure MongoDB is connected before handling API requests
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    res.status(503).json({
      message: 'Database connection unavailable'
    });
  }
});

// API routes
app.use('/api/categories', categoryRouter);
app.use('/api/units', unitRouter);
app.use('/api/fooditems', foodItemRouter);
app.use('/api/auth', authRouter);

// Unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Not found' });
});

// Start the server only during local development
if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      console.log('MongoDB Database Connected Successfully!');

      app.listen(PORT, () => {
        console.log(`FridgeRescue server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error('MongoDB connection failed:', error.message);
    });
}

export default app;