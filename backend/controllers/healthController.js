import { testDbConnection } from '../config/db.js';

export const getHealth = async (req, res) => {
  const dbStatus = await testDbConnection();
  
  res.status(200).json({
    status: 'ok',
    message: 'Backend Etherna Story API berjalan dengan baik',
    database: dbStatus.success ? 'Connected' : `Disconnected (${dbStatus.message})`,
    timestamp: new Date().toISOString(),
  });
};
