import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

// Load env vars before anything else
dotenv.config();

import connectDB from './config/db';

// Import routes
import authRoutes from './api/routes/auth';
import propertyRoutes from './api/routes/properties';
import aiRoutes from './api/routes/ai';
import tenantRoutes from './api/routes/tenants';
import maintenanceRoutes from './api/routes/maintenance';
import transactionRoutes from './api/routes/transactions';

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/transactions', transactionRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`));
