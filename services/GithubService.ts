export interface IGithubService {
  getUserInfo(token: string): Promise<any>;
}

export default class GithubService implements IGithubService {
  async getUserInfo(token: string): Promise<any> {
    try {
      const response = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github.v3+json',
          'User-Agent': 'yd-ai-bff',
          'X-GitHub-Api-Version': '2022-11-28'
        },
      });

      if (!response.ok) {
        throw new Error(`GitHub API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to fetch GitHub user info:', error);
      throw error;
    }
  }
}
