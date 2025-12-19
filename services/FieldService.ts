import prisma from '../utils/prisma';

export default class FieldService {
  async getFields() {
    return await prisma.field.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  async createField(data: { name: string; label?: string; type?: string }) {
    return await prisma.field.create({
      data
    });
  }

  async deleteField(id: number) {
    return await prisma.field.delete({
      where: { id }
    });
  }
}
