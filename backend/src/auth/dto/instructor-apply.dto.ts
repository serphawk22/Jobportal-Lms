import {
  IsEmail,
  IsString,
  IsNumber,
  MinLength,
  MaxLength,
  Min,
  Max,
  IsUrl,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class InstructorApplyDto {
  @ApiProperty({ example: "John Doe" })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ example: "john@example.com" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "StrongPass1" })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: "Programming" })
  @IsString()
  specialization: string;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @Min(0)
  @Max(50)
  experience: number;

  @ApiProperty({ example: "https://linkedin.com/in/johndoe" })
  @IsUrl()
  linkedin: string;

  @ApiProperty({ example: "I have been teaching programming for 5 years..." })
  @IsString()
  @MinLength(50)
  @MaxLength(500)
  bio: string;
}
