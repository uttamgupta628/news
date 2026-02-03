import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  location?: string;
  bio?: string;
  profileImage?: string;
  avatar?: string;
  language?: string;
  notificationsEnabled?: boolean;
  preferences?: {
    language?: string;
    notificationsEnabled?: boolean;
  };
  savedArticles: Array<{
    id: string;
    title: string;
    description: string;
    image: string;
    readTime: string;
    date: string;
    category: string;
    source: string;
    url: string;
    savedDate: Date;
  }>;
  readArticles: string[];
  sharedArticles: number;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema(
  {
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: 6,
      select: false,
    },
    fullName: {
      type: String,
      required: [true, 'Please add a full name'],
    },
    phone: {
      type: String,
    },
    location: {
      type: String,
    },
    bio: {
      type: String,
    },
    profileImage: {
      type: String,
    },
    avatar: {
      type: String,
    },
    language: {
      type: String,
      default: 'English',
    },
    notificationsEnabled: {
      type: Boolean,
      default: true,
    },
    preferences: {
      language: {
        type: String,
        default: 'English',
      },
      notificationsEnabled: {
        type: Boolean,
        default: true,
      },
    },
    savedArticles: [
      {
        id: {
          type: String,
          required: true,
        },
        title: {
          type: String,
          required: true,
        },
        description: {
          type: String,
        },
        image: {
          type: String,
        },
        readTime: {
          type: String,
        },
        date: {
          type: String,
        },
        category: {
          type: String,
          default: 'General',
        },
        source: {
          type: String,
          default: 'Unknown',
        },
        url: {
          type: String,
        },
        savedDate: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    readArticles: {
      type: [String],
      default: [],
    },
    sharedArticles: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password as string, salt);
  next();
});

// Compare password method
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>('User', UserSchema);