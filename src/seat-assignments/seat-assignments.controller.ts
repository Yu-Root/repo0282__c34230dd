import { Controller, Post, Body, UseGuards, Get, Param } from '@nestjs/common';
import { SeatAssignmentsService } from './seat-assignments.service';
import { AssignSeatDto } from './dto/assign-seat.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { UseGuards as NestUseGuards } from '@nestjs/common';

@Controller('seat-assignments')
export class SeatAssignmentsController {
  constructor(private readonly seatAssignmentsService: SeatAssignmentsService) {}

  @Post('assign')
  @NestUseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUDITOR, UserRole.ADMIN)
  async assignSeat(@Body() assignSeatDto: AssignSeatDto) {
    return this.seatAssignmentsService.assignSeat(assignSeatDto);
  }

  @Get('application/:applicationId')
  @NestUseGuards(JwtAuthGuard)
  async findByApplicationId(@Param('applicationId') applicationId: string) {
    return this.seatAssignmentsService.findByApplicationId(applicationId);
  }
}
