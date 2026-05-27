import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateApplicationDto {
  @IsNotEmpty()
  @IsString()
  examSessionId: string;

  @IsOptional()
  @IsString()
  materialFileName?: string;
}
