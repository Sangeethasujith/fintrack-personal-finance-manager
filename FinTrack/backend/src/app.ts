import express from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/auth.routes.js';
import transactionRoutes from './modules/transactions/transactions.routes.js';
import categoryRoutes from './modules/categories/category.routes.js';
import budgetRoutes from './modules/budgets/budget.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'FinTrack API is running!'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', usersRoutes);

app.use(errorHandler);

export default app;