import { POST, route } from 'awilix-koa';
import type { Context } from 'koa';
import type { IGithubService } from '../services/GithubService';

@route('/api/github')
export default class GithubApiController {
  private githubService: IGithubService;

  constructor({ githubService }: { githubService: IGithubService }) {
    this.githubService = githubService;
  }

  @POST()
  async getUser(ctx: Context): Promise<void> {
    const { token } = ctx.request.body as { token: string };
    
    // Always return JSON for this API endpoint
    if (!token) {
      ctx.status = 400;
      ctx.body = { error: 'Please provide a GitHub token' };
      return;
    }

    try {
      const user = await this.githubService.getUserInfo(token);
      ctx.body = user;
    } catch (error: any) {
      console.error('Github API Error:', error);
      ctx.status = 400;
      // Return the actual error message for debugging
      ctx.body = { 
        error: 'Failed to fetch user info',
        details: error.message || String(error),
        cause: error.cause ? String(error.cause) : undefined
      };
    }
  }
}
