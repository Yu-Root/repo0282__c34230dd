import { IsNotEmpty, IsString, IsInt, Min, Max } from 'class-validator';

export class CreateScoreDto {
  @IsNotEmpty()
  @IsString()
  candidateId: string;

  @IsNotEmpty()
  @IsString()
  examSessionId: string;

  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @Max(100)
  score: number;
}
