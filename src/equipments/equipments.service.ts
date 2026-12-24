import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateEquipmentDto,
  UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {
  constructor(private readonly prisma: PrismaService) {}

  private toHttpError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const target = error.meta?.target;
      const isAssetCode =
        (Array.isArray(target) && target.includes('assetCode')) ||
        (typeof target === 'string' && target.includes('assetCode'));
      const field = isAssetCode ? 'assetCode' : 'unknown';

      throw new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับที่มีอยู่แล้ว',
        errors: [
          {
            field,
            message: `${field} นี้ถูกใช้ไปแล้ว`,
          },
        ],
      });
    }
    throw error;
  }

  async findAll(category: string | undefined, page: number, limit: number) {
    const where: Prisma.EquipmentWhereInput = category ? { category } : {};
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.equipment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.equipment.count({ where }),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async search(q: string) {
    return this.prisma.equipment.findMany({
      where: {
        OR: [{ name: { contains: q } }, { assetCode: { contains: q } }],
      },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const found = await this.prisma.equipment.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return found;
  }

  async create(dto: CreateEquipmentDto) {
    try {
      return await this.prisma.equipment.create({
        data: {
          name: dto.name,
          assetCode: dto.assetCode,
          category: dto.category,
          pricePerDay: new Prisma.Decimal(dto.pricePerDay.toFixed(2)),
          stock: dto.stock,
        },
      });
    } catch (error) {
      this.toHttpError(error);
    }
  }

  async update(id: number, dto: UpdateEquipmentDto) {
    await this.findOne(id);
    const data: Prisma.EquipmentUpdateInput = {};

    if (dto.name !== undefined) data.name = dto.name;
    if (dto.assetCode !== undefined) data.assetCode = dto.assetCode;
    if (dto.category !== undefined) data.category = dto.category;
    if (dto.stock !== undefined) data.stock = dto.stock;
    if (dto.pricePerDay !== undefined) {
      data.pricePerDay = new Prisma.Decimal(dto.pricePerDay.toFixed(2));
    }

    try {
      return await this.prisma.equipment.update({
        where: { id },
        data,
      });
    } catch (error) {
      this.toHttpError(error);
    }
  }

  async borrow(id: number) {
    const current = await this.prisma.equipment.findUnique({ where: { id } });
    if (!current) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }

    const updated = await this.prisma.equipment.updateMany({
      where: {
        id,
        stock: { gt: 0 },
      },
      data: {
        stock: { decrement: 1 },
      },
    });

    if (updated.count === 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ไม่สามารถยืมอุปกรณ์ได้ เนื่องจากสต็อกเป็น 0',
        errors: [{ field: 'stock', message: 'อุปกรณ์หมดสต็อก (stock = 0)' }],
      });
    }

    return this.prisma.equipment.findUnique({ where: { id } });
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.prisma.equipment.delete({ where: { id } });
  }
}