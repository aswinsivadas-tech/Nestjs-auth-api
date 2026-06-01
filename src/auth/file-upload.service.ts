import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class FileUploadService {
  private readonly uploadDir: string;

  constructor(private readonly configService: ConfigService) {
    this.uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    if (!file || !file.buffer) {
      throw new InternalServerErrorException('No file buffer provided');
    }

    const filename = `${randomUUID()}-${file.originalname.replace(/\s+/g, '_')}`;
    const filePath = path.join(this.uploadDir, filename);

    try {
      await fs.promises.writeFile(filePath, file.buffer);
      
      const port = this.configService.get<number>('PORT') || 3000;
      const appUrl = this.configService.get<string>('APP_URL') || `http://localhost:${port}`;
      return `${appUrl}/uploads/${filename}`;
    } catch (error) {
      throw new InternalServerErrorException('Error uploading file locally');
    }
  }
}
