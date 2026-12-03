// Shared Mongoose toJSON transform: _id -> id, drop __v
export const cleanJson = (_doc, ret) => {
  ret.id = ret._id;
  delete ret._id;
  delete ret.__v;
  return ret;
};