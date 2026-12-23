import { describe, it, expect, vi, beforeEach } from 'vitest';
import { verifyFileContent, discardUploadOnError } from '../src/middleware/upload.middleware.js';
import { readFileHead, removeFile } from '../src/services/storage/index.js';

vi.mock('../src/services/storage/index.js', () => ({
  multerStorage: {},
  readFileHead: vi.fn(),
  removeFile: vi.fn(async () => {}),
}));

const check = async (originalname, content) => {
  readFileHead.mockResolvedValue(Buffer.from(content));
  const next = vi.fn();
  await verifyFileContent({ file: { filename: 'f', originalname } }, {}, next);
  return next;
};

beforeEach(() => vi.clearAllMocks());

describe('upload middleware', () => {
  it('accepts a real PDF', async () => {
    expect(await check('a.pdf', '%PDF-1.7')).toHaveBeenCalledWith();
  });

  it('rejects a fake PDF', async () => {
    const next = await check('a.pdf', 'hello');
    expect(next.mock.calls[0][0].statusCode).toBe(400);
  });

  it('removes the file after an error', async () => {
    const next = vi.fn();
    const error = new Error('boom');
    await discardUploadOnError(error, { file: { filename: 'f' } }, {}, next);
    expect(removeFile).toHaveBeenCalledWith('f');
    expect(next).toHaveBeenCalledWith(error);
  });
});