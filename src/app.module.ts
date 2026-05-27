import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ExamSessionsModule } from './exam-sessions/exam-sessions.module';
import { ApplicationsModule } from './applications/applications.module';
import { CandidatesModule } from './candidates/candidates.module';
import { SeatAssignmentsModule } from './seat-assignments/seat-assignments.module';
import { AdmissionTicketsModule } from './admission-tickets/admission-tickets.module';
import { ScoresModule } from './scores/scores.module';
import { HealthModule } from './health/health.module';
import { MockModule } from './mock/mock.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ExamSessionsModule,
    ApplicationsModule,
    CandidatesModule,
    SeatAssignmentsModule,
    AdmissionTicketsModule,
    ScoresModule,
    HealthModule,
    MockModule,
  ],
})
export class AppModule {}
