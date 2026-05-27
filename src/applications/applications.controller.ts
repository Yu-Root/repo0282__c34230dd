import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { ReviewApplicationDto } from './dto/review-application.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';
import { UseGuards as NestUseGuards } from '@nestjs/common';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CANDIDATE)
  async create(
    @CurrentUser() user: { id: string },
    @Body() createApplicationDto: CreateApplicationDto,
  ) {
    return this.applicationsService.create(user.id, createApplicationDto);
  }

  @Get('my')
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CANDIDATE)
  async findMyApplications(@CurrentUser() user: { id: string }) {
    return this.applicationsService.findMyApplications(user.id);
  }

  @Get()
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.AUDITOR)
  async findAll() {
    return this.applicationsService.findAll();
  }

  @Get(':id')
  @NestUseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    return this.applicationsService.findOne(id);
  }

  @Post(':id/review')
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUDITOR, UserRole.ADMIN)
  async review(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() reviewApplicationDto: ReviewApplicationDto,
  ) {
    return this.applicationsService.review(user.id, id, reviewApplicationDto);
  }
}
