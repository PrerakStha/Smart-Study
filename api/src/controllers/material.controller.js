import mongoose from 'mongoose';
import { Material } from '../models/Material.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { readFile, removeFile } from '../services/storage/index.js';

// GET /api/materials
// Students and teachers can view uploaded materials.
export const listMaterials = asyncHandler(async (req, res) => {
  const materials = await Material.find()
    .select('-fileUrl')
    .sort({ createdAt: -1 })
    .lean();

  const result = materials.map((material) => ({
    ...material,
    id: material._id.toString(),
    _id: undefined,
    fileUrl: material.fileName
      ? `/materials/${material._id}/download`
      : null,
  }));

  res.status(200).json({
    success: true,
    data: {
      materials: result,
    },
  });
});

// POST /api/materials
// Teachers can upload materials.
export const uploadMaterial = asyncHandler(async (req, res) => {
  const { title, type, subject, description } = req.body;

  if (!title?.trim() || !subject?.trim()) {
    throw new ApiError(400, 'Title and subject are required.');
  }

  const allowedTypes = [
    'Important topic',
    'Notes',
    'Syllabus',
    'Curriculum',
    'Other',
  ];

  if (!allowedTypes.includes(type)) {
    throw new ApiError(400, 'Invalid material type.');
  }

  if (!req.file && type !== 'Important topic') {
    throw new ApiError(400, 'Please upload a file.');
  }

  if (!req.file && !description?.trim()) {
    throw new ApiError(400, 'Add a description or upload a file.');
  }

  const material = await Material.create({
    teacherId: req.user._id,
    title: title.trim(),
    type,
    subject: subject.trim(),
    description: description?.trim() || '',
    fileName: req.file?.originalname || null,
    fileUrl: req.file?.filename || null,
    fileType: req.file?.mimetype || null,
    fileSize: req.file?.size || null,
  });

  const result = material.toJSON();

  result.fileUrl = material.fileUrl
    ? `/materials/${material.id}/download`
    : null;

  res.status(201).json({
    success: true,
    message: 'Material uploaded successfully.',
    data: {
      material: result,
    },
  });
});

// GET /api/materials/:id/download
// Authenticated students and teachers can download files.
export const downloadMaterial = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Invalid material ID.');
  }

  const material = await Material.findById(req.params.id);

  if (!material) {
    throw new ApiError(404, 'Material not found.');
  }

  if (!material.fileUrl) {
    throw new ApiError(404, 'This material has no attached file.');
  }

  const file = await readFile(material.fileUrl);

  const safeName = (material.fileName || 'material')
    .replace(/[\r\n"\\]/g, '_');

  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${safeName}"`
  );

  res.send(file);
});

// DELETE /api/materials/:id
// Teachers can delete only their own materials.
export const deleteMaterial = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Invalid material ID.');
  }

  const material = await Material.findById(req.params.id);

  if (!material) {
    throw new ApiError(404, 'Material not found.');
  }

  if (material.teacherId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can delete only your own materials.');
  }

  await material.deleteOne();

  if (material.fileUrl) {
    await removeFile(material.fileUrl);
  }

  res.status(200).json({
    success: true,
    message: 'Material deleted successfully.',
  });
});
