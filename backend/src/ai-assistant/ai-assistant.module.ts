import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { AiAssistantController } from "./ai-assistant.controller";
import { AiAssistantService } from "./ai-assistant.service";
import { AIConversationService } from "./conversation.service";
import { StudyNoteService } from "./study-note.service";
import { FlashCardService } from "./flash-card.service";

@Module({
  imports: [PrismaModule],
  controllers: [AiAssistantController],
  providers: [
    AiAssistantService,
    AIConversationService,
    StudyNoteService,
    FlashCardService,
  ],
  exports: [AiAssistantService],
})
export class AiAssistantModule {}
