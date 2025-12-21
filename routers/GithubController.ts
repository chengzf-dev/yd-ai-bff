import { GET, POST, route } from 'awilix-koa';
import type { Context } from 'koa';
import type { IGithubService } from '../services/GithubService';

@route('/github')
class GithubController {
  private githubService: IGithubService;

  constructor({ githubService }: { githubService: IGithubService }) {
    this.githubService = githubService;
  }

  @GET()
  async index(ctx: Context): Promise<void> {
    await ctx.render('github', {
      user: null,
      error: null,
    });
  }
}

export default GithubController;
