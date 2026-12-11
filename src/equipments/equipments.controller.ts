import {BadRequestException,Body,Controller,Delete,Get,HttpCode,Param,ParseIntPipe,Patch,Post,Query,} from '@nestjs/common';
import { EquipmentsService } from './equipments.service.js';
import {Equipment,EquipmentStatus,EquipmentType,} from './equipments.data.js';
import { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import { UpdateEquipmentDto } from './dto/update-equipment.dto.js';

const MAX_LIMIT = 50;// กำหนดค่าจำนวนสูงสุดในการค้นหา
const ALLOWED_TYPES: EquipmentType[] = [
  'camera',
  'laptop',
  'sensor',
  'projector',
];
const ALLOWED_STATUSES: EquipmentStatus[] = [
  'available',
  'borrowed',
  'repair',
];

function validatePayload(
  payload: Partial<CreateEquipmentDto>,
  requireAll: boolean,
) {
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
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ type มา -> เช็กว่าเป็นค่าใน ALLOWED_TYPES มั้ย
  if (requireAll || payload.type !== undefined) {
    if (!ALLOWED_TYPES.includes(payload.type as EquipmentType)) {
      throw new BadRequestException(
        'type ต้องเป็น camera, laptop, sensor หรือ projector เท่านั้น',
      );
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ status มา -> เช็กว่าเป็นค่าใน ALLOWED_STATUSES มั้ย
  if (requireAll || payload.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(payload.status as EquipmentStatus)) {
      throw new BadRequestException(
        'status ต้องเป็น available, borrowed หรือ repair เท่านั้น',
      );
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ pricePerDay มา -> เช็กว่าเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5000 มั้ย
  if (requireAll || payload.pricePerDay !== undefined) {
    if (
      !Number.isInteger(payload.pricePerDay) ||
      (payload.pricePerDay as number) < 0 ||
      (payload.pricePerDay as number) > 5000
    ) {
      throw new BadRequestException(
        'pricePerDay ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5000',
      );
    }
  }
  // ถ้าบังคับทุกฟิลด์ หรือมีการส่งฟิลด์ year มา -> เช็กว่าเป็นจำนวนเต็มตั้งแต่ 2550 ถึง 2569 มั้ย
  if (requireAll || payload.year !== undefined) {
    if (
      !Number.isInteger(payload.year) ||
      (payload.year as number) < 2550 ||
      (payload.year as number) > 2569
    ) {
      throw new BadRequestException(
        'year ต้องเป็นจำนวนเต็มตั้งแต่ 2550 ถึง 2569',
      );
    }
  }
}

@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly equipmentsService: EquipmentsService) { }

  @Get()
  findAll(
    @Query('type') type?: string,
    @Query('status') status?: string,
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
    if (type !== undefined && !ALLOWED_TYPES.includes(type as EquipmentType)) {
      throw new BadRequestException(
        'type ต้องเป็น camera, laptop, sensor หรือ projector เท่านั้น',
      );
    }
    if (
      status !== undefined &&
      !ALLOWED_STATUSES.includes(status as EquipmentStatus)
    ) {
      throw new BadRequestException(
        'status ต้องเป็น available, borrowed หรือ repair เท่านั้น',
      );
    }

    return this.equipmentsService.findAll(
      type as EquipmentType | undefined,
      status as EquipmentStatus | undefined,
      pageNumber,
      limitNumber,
    );
  }
  // การค้นหาข้อมูลตามคำค้น q
  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.equipmentsService.search(q) };
  }
  // การค้นหาข้อมูลตาม id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentsService.findOne(id);
  }
  // การสร้างข้อมูล
  @Post()
  create(@Body() dto: CreateEquipmentDto) {
    validatePayload(dto, true);
    return this.equipmentsService.create(dto as Omit<Equipment, 'id'>);
  }
  // การแก้ไขข้อมูลบางส่วน
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEquipmentDto,
  ) {
    validatePayload(dto, false);
    return this.equipmentsService.update(id, dto);
  }
  // การลบข้อมูล
  @Delete(':id')
  // กำหนด HTTP status code เป็น 204 No Content
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.equipmentsService.remove(id);
  }
}