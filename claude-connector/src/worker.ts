/** Cloudflare Workers entry point. Deploy with `npm run deploy` (wrangler). */
import { handleRequest } from "./http.js";

export default {
  fetch(request: Request): Promise<Response> {
    return handleRequest(request);
  }
};
