import {BadRequestException,Body,Controller,Delete,Get,HttpCode,Param,ParseIntPipe,Patch,Post,Query,} from '@nestjs/common';
import { MenusService } from './menus.service.js';
import { Menu, MenuCategory } from './menus.data.js';
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';

const MAX_LIMIT = 50;
const ALLOWED_CATEGORIES: MenuCategory[] = [
  'rice',
  'noodle',
  'drink',
  'dessert',
];
// ฟังก์ชันตรวจสอบความถูกต้องของ payload สำหรับการสร้างหรือแก้ไขเมนู
function validatePayload(payload: Partial<CreateMenuDto>, requireAll: boolean) {
  if (requireAll || payload.name !== undefined) {
    if (
      typeof payload.name !== 'string' ||
      payload.name.trim().length < 1 ||
      payload.name.length > 120
    ) {
      throw new BadRequestException(
        'name ต้องเป็นข้อความความยาว 1 ถึง 120 อักขระ',
      );
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ shop มา -> เช็กว่าเป็น string ความยาว 1-60 มั้ย
  if (requireAll || payload.shop !== undefined) {
    if (
      typeof payload.shop !== 'string' ||
      payload.shop.trim().length < 1 ||
      payload.shop.length > 60
    ) {
      throw new BadRequestException(
        'shop ต้องเป็นข้อความความยาว 1 ถึง 60 อักขระ',
      );
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ category มา -> เช็กว่าเป็นค่าใน ALLOWED_CATEGORIES มั้ย
  if (requireAll || payload.category !== undefined) {
    if (!ALLOWED_CATEGORIES.includes(payload.category as MenuCategory)) {
      throw new BadRequestException(
        'category ต้องเป็น rice, noodle, drink หรือ dessert เท่านั้น',
      );
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ price มา -> เช็กว่าเป็นจำนวนเต็มตั้งแต่ 10 ถึง 500 มั้ย
  if (requireAll || payload.price !== undefined) {
    if (
      !Number.isInteger(payload.price) ||
      (payload.price as number) < 10 ||
      (payload.price as number) > 500
    ) {
      throw new BadRequestException(
        'price ต้องเป็นจำนวนเต็มตั้งแต่ 10 ถึง 500',
      );
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ spicyLevel มา -> เช็กว่าเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5 มั้ย
  if (requireAll || payload.spicyLevel !== undefined) {
    if (
      !Number.isInteger(payload.spicyLevel) ||
      (payload.spicyLevel as number) < 0 ||
      (payload.spicyLevel as number) > 5
    ) {
      throw new BadRequestException(
        'spicyLevel ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5',
      );
    }
  }
}

@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly menusService: MenusService) {}
  // ฟังก์ชันตรวจสอบความถูกต้องของ payload สำหรับการสร้างหรือแก้ไขเมนู
  @Get()
  findAll(
    @Query('shop') shop?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
  
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > MAX_LIMIT
    ) {
      throw new BadRequestException(
        `limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`,
      );
    }

    let maxPriceNumber: number | undefined;
    if (maxPrice !== undefined) {
      if (maxPrice.trim() === '') {
        throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
      }
      maxPriceNumber = Number(maxPrice);
      if (!Number.isInteger(maxPriceNumber) || maxPriceNumber < 0) {
        throw new BadRequestException(
          'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
        );
      }
    }

    return this.menusService.findAll(
      shop,
      maxPriceNumber,
      pageNumber,
      limitNumber,
    );
  }
  // ฟังก์ชันค้นหาข้อมูลเมนูตามคำค้น q
  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.menusService.search(q) };
  }
  // ฟังก์ชันค้นหาข้อมูลเมนูตาม id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menusService.findOne(id);
  }
  // ฟังก์ชันสร้างข้อมูลเมนูใหม่
  @Post()
  create(@Body() dto: CreateMenuDto) {
    validatePayload(dto, true);
    return this.menusService.create(dto as Omit<Menu, 'id'>);
  }
  // ฟังก์ชันแก้ไขข้อมูลเมนูบางส่วน
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuDto) {
    validatePayload(dto, false);
    return this.menusService.update(id, dto);
  }
  // ฟังก์ชันลบข้อมูลเมนูตาม id
  @Delete(':id')
  // กำหนด HTTP status code เป็น 204 No Content
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.menusService.remove(id);
  }
}