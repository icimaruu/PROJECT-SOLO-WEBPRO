import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiAuthGuard } from './guards/ai-auth.guard';
import { validateParseTaskInput } from './dto/parse-task.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  /**
   * POST /ai/parse-task
   * Mengubah teks bebas tugas kuliah menjadi draf form terstruktur (human-in-the-loop).
   * Diproteksi oleh AiAuthGuard dan divalidasi dengan validateParseTaskInput.
   */
  @Post('parse-task')
  @UseGuards(AiAuthGuard)
  async parseTask(@Body() body: unknown) {
    const { text } = validateParseTaskInput(body);
    return this.aiService.parseTaskFromText(text);
  }
}
