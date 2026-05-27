import { IsNotEmpty, IsString, IsBoolean, IsOptional } from 'class-validator';

export class ReviewApplicationDto {
  @IsNotEmpty()
  @IsBoolean()
  approved: boolean;

  @IsOptional()
  @IsString()
  comment?: string;
}
