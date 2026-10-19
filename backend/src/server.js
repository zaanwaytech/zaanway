require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const webhookRoutes = require('./routes/webhookRoutes');
const apiRoutes = require('./routes/apiRoutes');
const { startReminderScheduler } = require('./services/reminderScheduler');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Raw body parser or JSON parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
connectDB();

// Start 30-minute automated reminder scheduler for Turf bookings
startReminderScheduler();

// Routes
// Webhook endpoint (accepts both /webhook and /api/webhook for maximum compatibility with Meta settings)
app.use('/webhook', webhookRoutes);
app.use('/api/webhook', webhookRoutes);

// Dashboard, Inbox, Contacts, Analytics, Catalog APIs
app.use('/api', apiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'Fixvil WhatsApp Automation Backend',
    metaGraphApiVersion: process.env.META_GRAPH_API_VERSION || 'v23.0',
    metaAppId: process.env.META_APP_ID || '1020860290572585'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Fixvil Backend Server running on port ${PORT}`);
  console.log(`📡 WhatsApp Webhook URL: http://localhost:${PORT}/webhook (Verify Token: ${process.env.META_WEBHOOK_VERIFY_TOKEN || 'fixvil123'})`);
});
