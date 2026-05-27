import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MockService } from '../mock/mock.service';
import { ApplicationStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AdmissionTicketsService {
  constructor(
    private prisma: PrismaService,
    private mockService: MockService,
  ) {}

  async issueTicket(applicationId: string) {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        candidate: true,
        examSession: true,
        seatAssignment: true,
        admissionTicket: true,
      },
    });

    if (!application) {
      throw new NotFoundException('报名不存在');
    }

    if (application.status !== ApplicationStatus.APPROVED) {
      throw new BadRequestException('仅审核通过的报名可发布准考证');
    }

    if (!application.seatAssignment) {
      throw new BadRequestException('请先分配座位');
    }

    if (application.admissionTicket) {
      return application.admissionTicket;
    }

    const ticketNumber = this.generateTicketNumber();

    const pdfMockUrl = await this.mockService.generateAdmissionTicketPdf(
      ticketNumber,
      application.candidate.name,
      application.examSession.name,
      application.seatAssignment.roomNumber,
      application.seatAssignment.seatNumber,
    );

    const ticket = await this.prisma.admissionTicket.create({
      data: {
        applicationId: application.id,
        ticketNumber,
        issuedAt: new Date(),
        pdfMockUrl,
      },
    });

    await this.mockService.sendSmsNotification(
      application.candidate.phone,
      `您的准考证已发布！准考证号：${ticketNumber}，考场：${application.seatAssignment.roomNumber}，座位号：${application.seatAssignment.seatNumber}`,
    );

    return ticket;
  }

  async findMyTicket(userId: string, applicationId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new ForbiddenException('考生信息不存在');
    }

    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        admissionTicket: {
          include: {
            application: {
              include: {
                examSession: true,
                seatAssignment: true,
                candidate: true,
              },
            },
          },
        },
      },
    });

    if (!application || application.candidateId !== candidate.id) {
      throw new ForbiddenException('无权查看此准考证');
    }

    return application.admissionTicket;
  }

  private generateTicketNumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const random = Math.floor(100000 + Math.random() * 900000);
    return `ZKZ${year}${random}`;
  }
}
