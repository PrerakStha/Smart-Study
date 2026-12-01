import { describe, it, expect, vi, beforeEach } from 'vitest';
import mongoose from 'mongoose';

vi.mock('../src/models/Document.js', () => ({
  Document: { create: vi.fn(), find: vi.fn(), findOne: vi.fn() },
}));

vi.mock('../src/services/generation.service.js', () => ({ startProcessing: vi.fn() }));

vi.mock('../src/utils/ApiError.js', () => ({
  ApiError: class ApiError extends Error {
    constructor(statusCode, message) {
      super(message);
      this.statusCode = statusCode;
    }
  },
}));

vi.mock('../src/utils/asyncHandler.js', () => ({
  asyncHandler: (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next),
}));

import { Document } from '../src/models/Document.js';
import { startProcessing } from '../src/services/generation.service.js';
import {
  uploadDocument,
  listDocuments,
  getDocument,
} from '../src/controllers/document.controller.js';

const mockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

const userId = new mongoose.Types.ObjectId();

beforeEach(() => {
  Document.create.mockReset();
  Document.find.mockReset();
  Document.findOne.mockReset();
  startProcessing.mockReset();
});

describe('uploadDocument', () => {
  const baseReq = (fileOverrides = {}) => ({
    user: { _id: userId },
    file: {
      originalname: 'Lecture Notes.PDF',
      size: 2048,
      filename: 'abc123.pdf',
      ...fileOverrides,
    },
    body: { summary: true, quiz: true, flashcards: false },
  });

  it('creates a document in "processing" state with the right fields', async () => {
    const created = { _id: 'doc1' };
    Document.create.mockResolvedValue(created);

    await uploadDocument(baseReq(), mockRes(), vi.fn());

    expect(Document.create).toHaveBeenCalledWith({
      userId,
      fileName: 'Lecture Notes.PDF',
      fileType: 'pdf', // lower-cased extension without the dot
      fileSize: 2048,
      fileUrl: 'abc123.pdf',
      generate: { summary: true, quiz: true, flashcards: false },
      status: 'processing',
    });
  });

  it('responds 202 and starts background processing', async () => {
    const created = { _id: 'doc1' };
    Document.create.mockResolvedValue(created);

    const res = mockRes();
    await uploadDocument(baseReq(), res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(202);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Upload accepted. Processing has started.',
      data: { document: created },
    });
    expect(startProcessing).toHaveBeenCalledWith('doc1');
  });

  it('sends the response before starting processing (NFR1)', async () => {
    Document.create.mockResolvedValue({ _id: 'doc1' });
    const res = mockRes();

    await uploadDocument(baseReq(), res, vi.fn());

    expect(res.json.mock.invocationCallOrder[0]).toBeLessThan(
      startProcessing.mock.invocationCallOrder[0]
    );
  });

  it('strips directory components from the original file name', async () => {
    Document.create.mockResolvedValue({ _id: 'doc1' });

    await uploadDocument(baseReq({ originalname: '../../etc/passwd.txt' }), mockRes(), vi.fn());

    const arg = Document.create.mock.calls[0][0];
    expect(arg.fileName).toBe('passwd.txt');
    expect(arg.fileType).toBe('txt');
  });

  it('removes control characters from the file name', async () => {
    Document.create.mockResolvedValue({ _id: 'doc1' });

    await uploadDocument(baseReq({ originalname: 'bad\u0000na\u001fme.txt' }), mockRes(), vi.fn());

    expect(Document.create.mock.calls[0][0].fileName).toBe('badname.txt');
  });

  it('truncates very long file names to 255 characters', async () => {
    Document.create.mockResolvedValue({ _id: 'doc1' });

    await uploadDocument(baseReq({ originalname: 'a'.repeat(400) + '.txt' }), mockRes(), vi.fn());

    expect(Document.create.mock.calls[0][0].fileName).toHaveLength(255);
  });

  it('falls back to "untitled" when the name is empty after cleaning', async () => {
    Document.create.mockResolvedValue({ _id: 'doc1' });

    await uploadDocument(baseReq({ originalname: '\u0001\u0002   ' }), mockRes(), vi.fn());

    expect(Document.create.mock.calls[0][0].fileName).toBe('untitled');
  });

  it('does not respond or start processing if creation fails', async () => {
    const err = new Error('db error');
    Document.create.mockRejectedValue(err);

    const res = mockRes();
    const next = vi.fn();
    await uploadDocument(baseReq(), res, next);

    expect(next).toHaveBeenCalledWith(err);
    expect(res.status).not.toHaveBeenCalled();
    expect(startProcessing).not.toHaveBeenCalled();
  });
});

describe('listDocuments', () => {
  it("returns only the current user's documents, newest first, max 100", async () => {
    const docs = [{ _id: 'd2' }, { _id: 'd1' }];
    const limit = vi.fn().mockResolvedValue(docs);
    const sort = vi.fn().mockReturnValue({ limit });
    Document.find.mockReturnValue({ sort });

    const res = mockRes();
    await listDocuments({ user: { _id: userId } }, res, vi.fn());

    expect(Document.find).toHaveBeenCalledWith({ userId });
    expect(sort).toHaveBeenCalledWith({ uploadedAt: -1 });
    expect(limit).toHaveBeenCalledWith(100);
    expect(res.json).toHaveBeenCalledWith({ success: true, data: { documents: docs } });
  });

  it('returns an empty list when the user has no documents', async () => {
    Document.find.mockReturnValue({
      sort: () => ({ limit: () => Promise.resolve([]) }),
    });

    const res = mockRes();
    await listDocuments({ user: { _id: userId } }, res, vi.fn());

    expect(res.json).toHaveBeenCalledWith({ success: true, data: { documents: [] } });
  });
});

describe('getDocument', () => {
  const validId = new mongoose.Types.ObjectId().toString();

  it('returns the document when it belongs to the user', async () => {
    const doc = { _id: validId, userId };
    Document.findOne.mockResolvedValue(doc);

    const res = mockRes();
    await getDocument({ params: { id: validId }, user: { _id: userId } }, res, vi.fn());

    expect(Document.findOne).toHaveBeenCalledWith({ _id: validId, userId });
    expect(res.json).toHaveBeenCalledWith({ success: true, data: { document: doc } });
  });

  it('returns 404 for an invalid ObjectId without querying the database', async () => {
    const next = vi.fn();
    await getDocument({ params: { id: 'not-an-id' }, user: { _id: userId } }, mockRes(), next);

    expect(next.mock.calls[0][0]).toMatchObject({ statusCode: 404, message: 'Document not found' });
    expect(Document.findOne).not.toHaveBeenCalled();
  });

  it("returns 404 (not 403) for another user's document", async () => {
    Document.findOne.mockResolvedValue(null); // userId filter excludes it

    const next = vi.fn();
    await getDocument({ params: { id: validId }, user: { _id: userId } }, mockRes(), next);

    expect(next.mock.calls[0][0]).toMatchObject({ statusCode: 404, message: 'Document not found' });
  });
});