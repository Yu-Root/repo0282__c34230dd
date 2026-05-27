import { Module } from '@nestjs/common';
import { CandidatesService } from './candidates.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [CandidatesService],
  exports: [CandidatesService],
})
export class CandidatesModule {}
