import express from 'express';
const app = express();
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import connectDB from './config/db.config.js';
import errorHandler from './middlewares/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import mockRoutes from './routes/mock.routes.js';
import uiPreviewRoutes from './routes/uiPreview.routes.js';

dotenv.config();
connectDB();

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);

//auths
app.use('/api/auth', authRoutes);

//mock-backend
app.use('/mock', mockRoutes);

//mock-ui-preview
app.use("/api/ui-preview", uiPreviewRoutes);

app.use(errorHandler);

app.listen(3000, () => {
  
});