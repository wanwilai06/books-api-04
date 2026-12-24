import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateMenuDto, UpdateMenuDto } from './schemas/menu.schema.js';
import type { MenuCategory } from './menus.data.js';

@Injectable()
export class MenusService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    category: MenuCategory | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    const where: Prisma.MenuWhereInput = {};
    if (category) where.category = category;
    if (maxPrice !== undefined) where.price = { lte: maxPrice };

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.menu.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.menu.count({ where }),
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
    return this.prisma.menu.findMany({
      where: {
        OR: [{ name: { contains: q } }, { shop: { contains: q } }],
      },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const found = await this.prisma.menu.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundException(`ไม่พบเมนูอาหารรหัส ${id}`);
    }
    return found;
  }

  async create(dto: CreateMenuDto) {
    try {
      return await this.prisma.menu.create({ data: dto });
    } catch (error) {
      if (this.isPrismaCode(error, 'P2002')) {
        throw new ConflictException(`sku "${dto.sku}" ซ้ำในระบบ`);
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateMenuDto) {
    try {
      return await this.prisma.menu.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      if (this.isPrismaCode(error, 'P2025')) {
        throw new NotFoundException(`ไม่พบเมนูอาหารรหัส ${id}`);
      }
      if (this.isPrismaCode(error, 'P2002')) {
        throw new ConflictException(`sku "${dto.sku}" ซ้ำในระบบ`);
      }
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.menu.delete({ where: { id } });
    } catch (error) {
      if (this.isPrismaCode(error, 'P2025')) {
        throw new NotFoundException(`ไม่พบเมนูอาหารรหัส ${id}`);
      }
      throw error;
    }
  }

  private isPrismaCode(error: unknown, code: string): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: unknown }).code === code
    );
  }
}