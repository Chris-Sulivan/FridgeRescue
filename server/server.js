import './config/env.js';          
import mongoose from "mongoose";
import app from './express.js';
import categoryRouter from './routes/categoryRoutes.js';
import unitRouter from './routes/unitsRoutes.js';
import foodItemRouter from './routes/fooditemRoutes.js';
import authRouter from './routes/authRoutes.js';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';

app.use('/api/categories', categoryRouter);
app.use('/api/units', unitRouter);
app.use('/api/fooditems', foodItemRouter);
app.use('/api/auth', authRouter);

// Deployment (Render): serve the built React app from client/dist.
// "npm run build" in the client creates that folder; any non-API URL gets index.html
// so React Router can show the right page (and its own 404).
const CLIENT_DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'client', 'dist');
app.use(express.static(CLIENT_DIST));
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  res.sendFile(path.join(CLIENT_DIST, 'index.html'), (err) => err && next());
});

// Unknown API routes answer JSON instead of HTML
app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

// Define the server port
const PORT = process.env.PORT || 5000;

// Retrieve strictly from environment variables
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("FATAL ERROR: MONGO_URI is not defined in the environment variables.");
  process.exit(1);
}

console.log('JWT_SECRET loaded:', !!process.env.JWT_SECRET);
console.log('MONGO_URI loaded:', !!process.env.MONGO_URI);

// Connect to MongoDB and start the server
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB Database Connected Successfully!");
    
    // Start the server only after the database connection is established
    app.listen(PORT, () => {
      console.log(`FridgeRescue server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Failed Error:", error.message);
  });

export default app;