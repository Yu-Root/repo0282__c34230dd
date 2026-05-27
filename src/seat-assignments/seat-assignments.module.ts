import { Module } from '@nestjs/common';
import { SeatAssignmentsService } from './seat-assignments.service';
import { SeatAssignmentsController } from './seat-assignments.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SeatAssignmentsController],
  providers: [SeatAssignmentsService],
  exports: [SeatAssignmentsService],
})
export class SeatAssignmentsModule {}
