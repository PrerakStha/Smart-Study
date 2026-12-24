import { useRef, useState } from 'react';
import { MATERIAL_TYPES } from './materialTypes';

const ACCEPT = '.pdf,.doc,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg';
const MAX_MB = 10;
const EMPTY = { title: '', type: 'Notes', subject: '', description: '' };

export default function MaterialUploadForm({ onUpload, progress }) {
  const [values, setValues] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef(null);
  const busy = progress !== null;

  const set = (e) => setValues({ ...values, [e.target.name]: e.target.value });


  function validate() {
    if (!values.title.trim() || !values.subject.trim()) return 'Add a title and a subject.';
    if (!file && values.type !== 'Important topic') return 'Choose a file to upload.';
    if (!file && !values.description.trim()) return 'Describe the topic or attach a file.';
    const ext = file && `.${file.name.split('.').pop().toLowerCase()}`;
    if (file && !ACCEPT.split(',').includes(ext)) return 'That file type is not supported.';
    if (file && file.size > MAX_MB * 1024 * 1024) return `The file must be ${MAX_MB} MB or smaller.`;
    return '';
  }

  async function submit(e) {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;
    if (await onUpload({ ...values, file })) {

      setValues(EMPTY);
      setFile(null);
      fileRef.current.value = '';
    }
  }

  return (
    <form className="tm-card tm-form" onSubmit={submit} noValidate>
      <h2>Add material</h2>
      <label>Title<input name="title" value={values.title} onChange={set} /></label>
      <label>Subject<input name="subject" value={values.subject} onChange={set} /></label>
      <label>Type
        <select name="type" value={values.type} onChange={set}>
          {MATERIAL_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>

      <label>Description<textarea name="description" rows="3" value={values.description} onChange={set} /></label>
      <label>File (up to {MAX_MB} MB)
        <input ref={fileRef} type="file" accept={ACCEPT} onChange={(e) => setFile(e.target.files[0] ?? null)} />
      </label>
      {error && <p className="tm-error" role="alert">{error}</p>}
      <button className="tm-primary" disabled={busy}>{busy ? `Uploading ${progress}%` : 'Upload material'}</button>
    </form>
  );
}