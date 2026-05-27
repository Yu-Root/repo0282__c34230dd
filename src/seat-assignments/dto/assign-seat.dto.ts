import { IsNotEmpty, IsString, IsInt, Min } from 'class-validator';

export class AssignSeatDto {
  @IsNotEmpty()
  @IsString()
  applicationId: string;

  @IsNotEmpty()
  @IsString()
  roomNumber: string;

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  seatNumber: number;
}
