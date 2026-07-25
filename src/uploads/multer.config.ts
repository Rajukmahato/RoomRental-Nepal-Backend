import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = parseInt(process.env.MAX_UPLOAD_SIZE_MB ?? '5', 10) * 1024 * 1024;

function imageFileFilter(_req: unknown, file: Express.Multer.File, callback: (error: Error | null, accept: boolean) => void) {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    callback(new BadRequestException('Only JPEG, PNG, or WEBP images are allowed'), false);
    return;
  }
  callback(null, true);
}

export const avatarMulterOptions = {
  storage: diskStorage({
    destination: `${process.env.UPLOAD_DIR ?? 'uploads'}/avatars`,
    filename: (_req, file, callback) => callback(null, `${uuidv4()}${extname(file.originalname)}`),
  }),
  fileFilter: imageFileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
};

export const roomPhotosMulterOptions = {
  storage: diskStorage({
    destination: `${process.env.UPLOAD_DIR ?? 'uploads'}/rooms`,
    filename: (_req, file, callback) => callback(null, `${uuidv4()}${extname(file.originalname)}`),
  }),
  fileFilter: imageFileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 8 },
};
