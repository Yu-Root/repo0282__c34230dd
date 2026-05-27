import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MockService } from '../mock/mock.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { ReviewApplicationDto } from './dto/review-application.dto';
import { ApplicationStatus, SessionStatus, UserRole } from '@prisma/client';

@Injectable()
export class ApplicationsService {
  constructor(
    private prisma: PrismaService,
    private mockService: MockService,
  ) {}

  async create(userId: string, dto: CreateApplicationDto) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new ForbiddenException('考生信息不存在，请先完善信息');
    }

    const existingApplication = await this.prisma.application.findFirst({
      where: {
        candidateId: candidate.id,
        examSessionId: dto.examSessionId,
      },
    });

    if (existingApplication) {
      throw new BadRequestException('您已报名该考试，请勿重复报名');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const session = await tx.examSession.findUnique({
        where: { id: dto.examSessionId },
      });

      if (!session) {
        throw new NotFoundException('考试批次不存在');
      }

      if (session.status !== SessionStatus.OPEN) {
        throw new BadRequestException('该考试暂不接受报名');
      }

      const applicationCount = await tx.application.count({
        where: { examSessionId: dto.examSessionId },
      });

      if (applicationCount >= session.capacity) {
        throw new BadRequestException('名额已满，报名失败');
      }

      let materialUrl: string | undefined;
      if (dto.materialFileName) {
        materialUrl = await this.mockService.uploadMaterial(
          candidate.id,
          dto.materialFileName,
        );
      }

      const application = await tx.application.create({
        data: {
          candidateId: candidate.id,
          examSessionId: dto.examSessionId,
          status: ApplicationStatus.PENDING,
          materialUrl,
        },
      });

      const paymentResult = await this.mockService.processPayment(application.id, 100);
      
      await tx.application.update({
        where: { id: application.id },
        data: { paymentMockUrl: paymentResult.paymentUrl },
      });

      await this.mockService.sendSmsNotification(
        candidate.phone,
        `您已成功报名${session.name}，请等待审核。报名号：${application.id.substring(0, 8)}`,
      );

      return tx.application.findUnique({
        where: { id: application.id },
        include: {
          examSession: true,
          candidate: true,
        },
      });
    });

    return result;
  }

  async findMyApplications(userId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      return [];
    }

    return this.prisma.application.findMany({
      where: { candidateId: candidate.id },
      include: {
        examSession: true,
        seatAssignment: true,
        admissionTicket: true,
        reviewedBy: { select: { id: true, username: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll() {
    return this.prisma.application.findMany({
      include: {
        examSession: true,
        candidate: true,
        seatAssignment: true,
        admissionTicket: true,
        reviewedBy: { select: { id: true, username: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.application.findUnique({
      where: { id },
      include: {
        examSession: true,
        candidate: true,
        seatAssignment: true,
        admissionTicket: true,
        reviewedBy: { select: { id: true, username: true } },
      },
    });
  }

  async review(reviewerId: string, applicationId: string, dto: ReviewApplicationDto) {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { candidate: true, examSession: true },
    });

    if (!application) {
      throw new NotFoundException('报名不存在');
    }

    if (application.status !== ApplicationStatus.PENDING) {
      throw new BadRequestException('该报名已被审核');
    }

    const newStatus = dto.approved ? ApplicationStatus.APPROVED : ApplicationStatus.REJECTED;

    const updatedApplication = await this.prisma.application.update({
      where: { id: applicationId },
      data: {
        status: newStatus,
        reviewedById: reviewerId,
        reviewedAt: new Date(),
        reviewComment: dto.comment,
      },
      include: { candidate: true },
    });

    const message = dto.approved
      ? `恭喜您的报名已通过审核，请等待准考证发布。`
      : `抱歉，您的报名未通过审核：${dto.comment || '未说明原因'}`;

    await this.mockService.sendSmsNotification(
      updatedApplication.candidate.phone,
      message,
    );

    return updatedApplication;
  }
}
