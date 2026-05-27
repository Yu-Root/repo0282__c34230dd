import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AssignSeatDto } from './dto/assign-seat.dto';
import { ApplicationStatus } from '@prisma/client';

@Injectable()
export class SeatAssignmentsService {
  constructor(private prisma: PrismaService) {}

  async assignSeat(dto: AssignSeatDto) {
    const application = await this.prisma.application.findUnique({
      where: { id: dto.applicationId },
      include: { seatAssignment: true, examSession: true },
    });

    if (!application) {
      throw new NotFoundException('报名不存在');
    }

    if (application.status !== ApplicationStatus.APPROVED) {
      throw new BadRequestException('仅审核通过的报名可分配座位');
    }

    if (application.seatAssignment) {
      throw new BadRequestException('该报名已分配座位');
    }

    const existingSeat = await this.prisma.seatAssignment.findFirst({
      where: {
        examSessionId: application.examSessionId,
        roomNumber: dto.roomNumber,
        seatNumber: dto.seatNumber,
      },
    });

    if (existingSeat) {
      throw new BadRequestException(`考场 ${dto.roomNumber} 座位 ${dto.seatNumber} 已被占用`);
    }

    return this.prisma.seatAssignment.create({
      data: {
        applicationId: dto.applicationId,
        examSessionId: application.examSessionId,
        roomNumber: dto.roomNumber,
        seatNumber: dto.seatNumber,
      },
      include: {
        application: {
          include: { candidate: true, examSession: true },
        },
      },
    });
  }

  async findByApplicationId(applicationId: string) {
    return this.prisma.seatAssignment.findUnique({
      where: { applicationId },
    });
  }
}
