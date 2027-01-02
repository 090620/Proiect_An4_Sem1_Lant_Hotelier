import 'dotenv/config';

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

if (isProduction && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET trebuie setat in productie');
}

export const config = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT) || 3000,
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  sessionSecret: process.env.SESSION_SECRET || 'secret-doar-pentru-dezvoltare',
  // In productie cookie-ul sesiunii se trimite doar prin HTTPS. Pentru demonstratia locala prin
  // Docker (http://localhost) se seteaza COOKIE_SECURE=false; implicit ramane true in productie.
  cookieSecure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProduction,
};
