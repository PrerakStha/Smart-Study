import { useEffect, useState } from 'react';
import { deleteMaterial, getMaterials, uploadMaterial } from '../api/materials.api';

const message = (err, fallback) => err?.response?.data?.message ?? fallback;

export function useCourseMaterials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(null); // null = not uploading

  useEffect(() => {
    getMaterials()
      .then(setMaterials)
      .catch((e) => setError(message(e, 'Could not load materials. Refresh to try again.')))
      .finally(() => setLoading(false));

  }, []);

  async function upload(values) {
    setError('');
    setProgress(0);
    try {
      const item = await uploadMaterial(values, setProgress);
      setMaterials((list) => [item, ...list]);
      return true;
    } catch (e) {
      setError(message(e, 'Upload failed. Check your connection and try again.'));
      return false;
    } finally {
      setProgress(null);
    }
  }


  async function remove(id) {
    setError('');
    try {
      await deleteMaterial(id);
      setMaterials((list) => list.filter((m) => m.id !== id));
    } catch (e) {
      setError(message(e, 'Could not delete that item. Try again.'));
    }
  }

  return { materials, loading, error, progress, upload, remove };
}