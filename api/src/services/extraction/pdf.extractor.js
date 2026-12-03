import { getDocumentProxy, extractText } from 'unpdf';
import { ProcessingError } from '../../utils/ProcessingError.js';

export async function extractPdfText(buffer) {
  let pdf;
  try {
    // new Uint8Array(buffer) makes a standalone copy. Node serves small files from a
    // shared memory pool, and some PDF libraries misread such buffers.
    pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: true });
    return text;
  } catch {
    throw new ProcessingError('This PDF could not be read. It may be corrupted or password-protected.');
  } finally {
    // Free the parsed document. A cleanup problem must never hide the real result.
    try {
      await pdf?.loadingTask?.destroy();
    } catch {
      /* ignore */
    }
  }
}