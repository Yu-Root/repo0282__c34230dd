import { Controller, Post, Body, Get, Param, UseGuards, Query } from '@nestjs/common';
import { ScoresService } from './scores.service';
import { CreateScoreDto } from './dto/create-score.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';
import { UseGuards as NestUseGuards } from '@nestjs/common';

@Controller('scores')
export class ScoresController {
  constructor(private readonly scoresService: ScoresService) {}

  @Post()
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async createOrUpdate(@Body() createScoreDto: CreateScoreDto) {
    return this.scoresService.createOrUpdate(createScoreDto);
  }

  @Post(':id/publish')
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async publish(@Param('id') id: string) {
    return this.scoresService.publish(id);
  }

  @Post('publish-all/:examSessionId')
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async publishAllBySession(@Param('examSessionId') examSessionId: string) {
    return this.scoresService.publishAllBySession(examSessionId);
  }

  @Get()
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async findAll() {
    return this.scoresService.findAll();
  }

  @Get('session/:examSessionId')
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.AUDITOR)
  async findBySession(@Param('examSessionId') examSessionId: string) {
    return this.scoresService.findBySession(examSessionId);
  }

  @Get('my')
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CANDIDATE)
  async findMyScore(
    @CurrentUser() user: { id: string },
    @Query('examSessionId') examSessionId?: string,
  ) {
    return this.scoresService.findMyScore(user.id, examSessionId);
  }

  @Get('query')
  async queryByIdCard(
    @Query('idCard') idCard: string,
    @Query('examSessionId') examSessionId: string,
  ) {
    return this.scoresService.queryByIdCard(idCard, examSessionId);
  }
}
