require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.get('/api/public/dentists',async(req,res)=>res.json(await require('./models/Dentist').find().select('firstName lastName specialty').lean()));
app.get('/api/health', (req,res) => res.json({status:'OK',service:'DentaCode Backend'}));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/dentists', require('./routes/dentistRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
const path=require('node:path');const dist=path.resolve(__dirname,'../frontend/dist');app.use(express.static(dist));
app.use((req,res) => res.status(404).json({message:'Route not found'}));
app.use((err,req,res,next) => {
  if (err instanceof SyntaxError && err.status === 400) return res.status(400).json({message:'Invalid JSON'});
  console.error(err.message);
  res.status(500).json({message:'Internal server error'});
});
const port = Number(process.env.PORT || 5000);
connectDB().then(() => app.listen(port, () => console.log(`DentaCode listening on ${port}`)))
  .catch(err => { console.error('Startup failed:',err.message); process.exitCode=1; });
