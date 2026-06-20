import { IsString, IsOptional } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateConversationDto {
  @ApiProperty()
  @IsString()
  courseId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  title?: string;
}
