import api from './axios';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_MATERIALS !== 'false';

let mock = [];

export async function getMaterials() {
  if (USE_MOCK) return [...mock];

  const { data } = await api.get('/materials');
  return data.data.materials;
}

export async function uploadMaterial(
  { title, type, subject, description, file },
  onProgress
) {
  if (USE_MOCK) {
    const item = {
      id: crypto.randomUUID(),
      title,
      type,
      subject,
      description,
      fileName: file?.name ?? null,
      createdAt: new Date().toISOString(),
    };

    mock = [item, ...mock];
    return item;
  }

  const body = new FormData();

  body.append('title', title);
  body.append('type', type);
  body.append('subject', subject);
  body.append('description', description);

  if (file) {
    body.append('file', file);
  }

  const { data } = await api.post('/materials', body, {
    onUploadProgress: (event) => {
      if (event.total) {
        onProgress?.(
          Math.round((event.loaded / event.total) * 100)
        );
      }
    },
  });

  return data.data.material;
}

export async function deleteMaterial(id) {
  if (USE_MOCK) {
    mock = mock.filter((material) => material.id !== id);
    return;
  }

  await api.delete(`/materials/${id}`);
}
