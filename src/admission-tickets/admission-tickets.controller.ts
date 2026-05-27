import { Controller, Post, Param, Get, UseGuards } from '@nestjs/common';
import { AdmissionTicketsService } from './admission-tickets.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';
import { UseGuards as NestUseGuards } from '@nestjs/common';

@Controller('admission-tickets')
export class AdmissionTicketsController {
  constructor(private readonly admissionTicketsService: AdmissionTicketsService) {}

  @Post('issue/:applicationId')
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async issueTicket(@Param('applicationId') applicationId: string) {
    return this.admissionTicketsService.issueTicket(applicationId);
  }

  @Get('my/:applicationId')
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CANDIDATE)
  async findMyTicket(
    @CurrentUser() user: { id: string },
    @Param('applicationId') applicationId: string,
  ) {
    return this.admissionTicketsService.findMyTicket(user.id, applicationId);
  }
}
