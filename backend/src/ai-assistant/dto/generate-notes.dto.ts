import { IsString, IsOptional, IsArray } from "class-validator";

export class GenerateNotesDto {
  @IsString()
  lessonId: string;

  @IsString()
  @IsOptional()
  style?: "bullets" | "detailed" | "outline";
}
