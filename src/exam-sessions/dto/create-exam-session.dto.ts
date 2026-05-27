import { IsNotEmpty, IsString, IsInt, IsOptional, IsDateString, Min } from 'class-validator';

export class CreateExamSessionDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsDateString()
  examDate: string;

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  capacity: number;

  @IsOptional()
  @IsString()
  description?: string;
}
