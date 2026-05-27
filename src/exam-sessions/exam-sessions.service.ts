import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExamSessionDto } from './dto/create-exam-session.dto';
import { UserRole, SessionStatus } from '@prisma/client';

@Injectable()
export class ExamSessionsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userRole?: UserRole) {
    const sessions = await this.prisma.examSession.findMany({
      where: userRole === UserRole.CANDIDATE 
        ? { status: SessionStatus.OPEN } 
        : {},
      include: {
        createdBy: { select: { id: true, username: true } },
        _count: {
          select: { applications: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sessions.map(session => ({
      ...session,
      applicationsCount: session._count.applications,
      _count: undefined,
    }));
  }

  async findOne(id: string) {
    const session = await this.prisma.examSession.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, username: true } },
        _count: {
          select: { applications: true },
        },
      },
    });

    if (!session) return null;

    return {
      ...session,
      applicationsCount: session._count.applications,
      _count: undefined,
    };
  }

  async create(userId: string, dto: CreateExamSessionDto) {
    return this.prisma.examSession.create({
      data: {
        name: dto.name,
        examDate: new Date(dto.examDate),
        capacity: dto.capacity,
        description: dto.description,
        status: SessionStatus.DRAFT,
        createdById: userId,
      },
      include: {
        createdBy: { select: { id: true, username: true } },
      },
    });
  }

  async openSession(userId: string, sessionId: string) {
    const session = await this.prisma.examSession.findUnique({
      where: { id: sessionId },
      include: { createdBy: true },
    });

    if (!session) {
      throw new ForbiddenException('考试批次不存在');
    }

    if (session.createdById !== userId && session.createdBy.role !== UserRole.ADMIN) {
      throw new ForbiddenException('无权限操作此考试批次');
    }

    return this.prisma.examSession.update({
      where: { id: sessionId },
      data: { status: SessionStatus.OPEN },
    });
  }
}
