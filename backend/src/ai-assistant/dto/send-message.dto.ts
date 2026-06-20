import { IsString, MinLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class SendMessageDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  message: string;
}
