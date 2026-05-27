import { Module } from '@nestjs/common';
import { AdmissionTicketsService } from './admission-tickets.service';
import { AdmissionTicketsController } from './admission-tickets.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { MockModule } from '../mock/mock.module';

@Module({
  imports: [PrismaModule, MockModule],
  controllers: [AdmissionTicketsController],
  providers: [AdmissionTicketsService],
  exports: [AdmissionTicketsService],
})
export class AdmissionTicketsModule {}
