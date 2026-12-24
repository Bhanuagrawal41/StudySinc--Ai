import mongoose, { Schema, Types } from 'mongoose';

interface IChunk {
  planId: Types.ObjectId;
  source: string;
  text: string;
  embedding: number[];
}

const ChunkSchema = new Schema<IChunk>({
  planId: { type: Schema.Types.ObjectId, ref: 'Plan', required: true, index: true },
  source: { type: String, required: true },
  text: { type: String, required: true },
  embedding: { type: [Number], required: true },
});

export default mongoose.model<IChunk>('Chunk', ChunkSchema);
