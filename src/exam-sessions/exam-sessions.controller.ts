import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ExamSessionsService } from './exam-sessions.service';
import { CreateExamSessionDto } from './dto/create-exam-session.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';
import { UseGuards as NestUseGuards } from '@nestjs/common';

@Controller('exam-sessions')
export class ExamSessionsController {
  constructor(private readonly examSessionsService: ExamSessionsService) {}

  @Get()
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  async findAll(@CurrentUser() user: { id: string; role: UserRole }) {
    return this.examSessionsService.findAll(user.role);
  }

  @Get(':id')
  @NestUseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    return this.examSessionsService.findOne(id);
  }

  @Post()
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async create(
    @CurrentUser() user: { id: string },
    @Body() createExamSessionDto: CreateExamSessionDto,
  ) {
    return this.examSessionsService.create(user.id, createExamSessionDto);
  }

  @Post(':id/open')
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async openSession(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
  ) {
    return this.examSessionsService.openSession(user.id, id);
  }
}
