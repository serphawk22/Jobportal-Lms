import { IsString, IsOptional, IsNumber } from "class-validator";

export class GenerateFlashcardsDto {
  @IsString()
  lessonId: string;

  @IsNumber()
  @IsOptional()
  count?: number;
}
