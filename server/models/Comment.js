import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    content: { type: String, required: true, trim: true, maxlength: 280 },
  },
  { timestamps: true }
);

export default mongoose.model('Comment', commentSchema);
