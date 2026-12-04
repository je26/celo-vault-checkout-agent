// Vercel serverless entrypoint: same handler as the local dev server.
import { handleAll } from '../public-routes.mjs';

export default handleAll;
