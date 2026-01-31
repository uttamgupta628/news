import mongoose, { Document, Schema } from 'mongoose';

export interface IArticle extends Document {
  title: string;
  category: string;
  readTime: string;
  image: string;
  content: string;
  author: string;
  publishedDate: Date;
  saves: number;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

const articleSchema = new Schema<IArticle>(
  {
    title: {
      type: String,
      required: [true, 'Please provide article title'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please provide article category'],
      enum: ['Technology', 'Environment', 'Finance', 'Science', 'Business', 'Health', 'Politics', 'Sports'],
    },
    readTime: {
      type: String,
      required: [true, 'Please provide read time'],
    },
    image: {
      type: String,
      required: [true, 'Please provide article image'],
    },
    content: {
      type: String,
      required: [true, 'Please provide article content'],
    },
    author: {
      type: String,
      required: [true, 'Please provide author name'],
    },
    publishedDate: {
      type: Date,
      default: Date.now,
    },
    saves: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IArticle>('Article', articleSchema);
