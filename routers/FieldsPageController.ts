import { GET, route } from 'awilix-koa';
import { Context } from 'koa';

@route('/fields')
export default class FieldsPageController {
  private fieldService: any;
  constructor({ fieldService }: any) {
    this.fieldService = fieldService;
  }

  @GET()
  async index(ctx: Context) {
    const fields = await this.fieldService.getFields();
    await ctx.render('fields', { fields });
  }
}
