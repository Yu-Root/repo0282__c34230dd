import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateScoreDto } from './dto/create-score.dto';

@Injectable()
export class ScoresService {
  constructor(private prisma: PrismaService) {}

  async createOrUpdate(dto: CreateScoreDto) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { id: dto.candidateId },
    });

    if (!candidate) {
      throw new NotFoundException('考生不存在');
    }

    const examSession = await this.prisma.examSession.findUnique({
      where: { id: dto.examSessionId },
    });

    if (!examSession) {
      throw new NotFoundException('考试批次不存在');
    }

    const existingScore = await this.prisma.scoreRecord.findFirst({
      where: {
        candidateId: dto.candidateId,
        examSessionId: dto.examSessionId,
      },
    });

    if (existingScore) {
      if (existingScore.published) {
        throw new BadRequestException('成绩已发布，无法修改');
      }

      return this.prisma.scoreRecord.update({
        where: { id: existingScore.id },
        data: { score: dto.score },
        include: { examSession: true },
      });
    }

    return this.prisma.scoreRecord.create({
      data: {
        candidateId: dto.candidateId,
        examSessionId: dto.examSessionId,
        score: dto.score,
        published: false,
      },
      include: { examSession: true },
    });
  }

  async publish(scoreId: string) {
    const score = await this.prisma.scoreRecord.findUnique({
      where: { id: scoreId },
      include: { examSession: true },
    });

    if (!score) {
      throw new NotFoundException('成绩记录不存在');
    }

    if (score.published) {
      return score;
    }

    return this.prisma.scoreRecord.update({
      where: { id: scoreId },
      data: {
        published: true,
        publishedAt: new Date(),
      },
      include: { examSession: true },
    });
  }

  async publishAllBySession(examSessionId: string) {
    const result = await this.prisma.scoreRecord.updateMany({
      where: {
        examSessionId,
        published: false,
      },
      data: {
        published: true,
        publishedAt: new Date(),
      },
    });

    return { publishedCount: result.count };
  }

  async findAll() {
    return this.prisma.scoreRecord.findMany({
      include: { examSession: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findBySession(examSessionId: string) {
    return this.prisma.scoreRecord.findMany({
      where: { examSessionId },
      include: { examSession: true },
      orderBy: { score: 'desc' },
    });
  }

  async findMyScore(userId: string, examSessionId?: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new ForbiddenException('考生信息不存在');
    }

    const where: any = {
      candidateId: candidate.id,
      published: true,
    };

    if (examSessionId) {
      where.examSessionId = examSessionId;
    }

    const scores = await this.prisma.scoreRecord.findMany({
      where,
      include: { examSession: true },
      orderBy: { createdAt: 'desc' },
    });

    return scores;
  }

  async queryByIdCard(idCard: string, examSessionId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { idCard },
    });

    if (!candidate) {
      return null;
    }

    const score = await this.prisma.scoreRecord.findFirst({
      where: {
        candidateId: candidate.id,
        examSessionId,
        published: true,
      },
      include: { examSession: true },
    });

    if (!score) {
      return null;
    }

    return {
      ...score,
      candidateName: candidate.name,
      candidateIdCard: idCard.replace(/(.{6})(.{8})(.*)/, '$1********$3'),
    };
  }
}
