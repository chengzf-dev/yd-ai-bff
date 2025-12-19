import { GET, POST, DELETE, route } from 'awilix-koa';
import { Context } from 'koa';

@route('/api/fields')
class FieldController {
  private fieldService: any;
  constructor({ fieldService }: any) {
    this.fieldService = fieldService;
  }

  @GET()
  async getFields(ctx: Context) {
    const fields = await this.fieldService.getFields();
    ctx.body = {
      code: 200,
      data: fields,
      msg: 'success'
    };
  }

  @POST()
  async createField(ctx: Context) {
    const { name, label, type } = ctx.request.body as any;
    try {
      const field = await this.fieldService.createField({ name, label, type });
      ctx.body = {
        code: 200,
        data: field,
        msg: 'success'
      };
    } catch (e: any) {
      ctx.body = {
        code: 500,
        msg: e.message
      };
    }
  }

  @route('/:id')
  @DELETE()
  async deleteField(ctx: Context) {
    const { id } = ctx.params;
    try {
      await this.fieldService.deleteField(Number(id));
      ctx.body = {
        code: 200,
        msg: 'success'
      };
    } catch (e: any) {
      ctx.body = {
        code: 500,
        msg: e.message
      };
    }
  }
}

export default FieldController;
