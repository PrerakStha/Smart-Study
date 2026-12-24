import multer from 'multer';
import {
  multerStorage,
  readFileHead,
  removeFile,
} from '../services/storage/index.js';
import { ApiError } from '../utils/ApiError.js';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const allowedTypes = {
  'application/pdf': '.pdf',
  'text/plain': '.txt',
};

const upload = multer({
  storage: multerStorage,

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },

  fileFilter: (_req, file, cb) => {
    const extension = file.originalname
      .toLowerCase()
      .slice(file.originalname.lastIndexOf('.'));

    const expectedExtension = allowedTypes[file.mimetype];

    if (!expectedExtension || extension !== expectedExtension) {
      return cb(
        new ApiError(
          400,
          'Only PDF and TXT files are supported.'
        )
      );
    }

    cb(null, true);
  },
}).single('file');

export function uploadMaterialFile(req, res, next) {
  upload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(
            new ApiError(400, 'Maximum file size is 10 MB.')
          );
        }

        return next(new ApiError(400, err.message));
      }

      return next(err);
    }

    next();
  });
}

// Verify actual file content, not just its extension.
export async function verifyMaterialFile(req, _res, next) {
  if (!req.file) return next();

  try {
    const head = await readFileHead(req.file.filename, 1024);

    const isPdf = req.file.originalname
      .toLowerCase()
      .endsWith('.pdf');

    const valid = isPdf
      ? head.subarray(0, 5).toString('latin1') === '%PDF-'
      : !head.includes(0);

    if (!valid) {
      throw new ApiError(400, 'Invalid file content.');
    }

    next();
  } catch (error) {
    next(error);
  }
}

// Remove uploaded files if validation or saving fails.
export async function discardMaterialOnError(err, req, _res, next) {
  if (req.file) {
    await removeFile(req.file.filename).catch(() => {});
  }

  next(err);
}