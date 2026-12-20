import app from './app.js';
import { env } from './backend/config/env.js';

const PORT = env.expressPort;
const HOST = '0.0.0.0';

const server = app.listen(PORT, HOST, () => {
  console.log(`Server Express.js API Gateway SD Qita berjalan di http://${HOST}:${PORT} (${env.nodeEnv})`);
  console.log(`Layanan internal PHP/Laravel terhubung ke ${env.laravelApiUrl}`);
});

export default server;
