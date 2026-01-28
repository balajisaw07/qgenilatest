import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    username: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['SUPER_ADMIN', 'ADMIN', 'MENTOR', 'USER', 'HIRING_PARTNER', 'OTHER'],
      default: 'USER',
    },
    isApproved: {
      type: Boolean,
      default: function () {
        return this.role === 'USER' || this.role === 'OTHER';
      },
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    blockedReason: {
      type: String,
      default: null,
    },
    blockedAt: {
      type: Date,
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    lastActiveAt: {
      type: Date,
      default: null,
    },
    lastLoginIP: {
      type: String,
      default: null,
    },
    profileImage: {
      type: String,
      default: 'https://cdn-icons-png.flaticon.com/512/3177/3177440.png',
    },
    bio: {
      type: String,
      default: null,
    },
    mobile: {
      type: String,
      default: ""
    },
    location: {
      type: String,
      default: ""
    },
    dob: {
      type: String, // or Date if you want date-type
      default: ""
    },
    gender: {
      type: String,
      enum: ["male", "female", "other", ""],
      default: ""
    },

    qualification: {
      type: String,
      default: ""
    },
    college: {
      type: String,
      default: ""
    },
    course: {
      type: String,
      default: ""
    },
    year: {
      type: String,
      default: ""
    },
    achievements: {
      type: String,
      default: ""
    },
    

  
    company: {
      type: String,
      default: ""
    },
    experience: {
      type: String,
      default: ""
    },

    skills: {
      type: [String], // OR Array
      default: ""
    },

    links: {
      type: [String], // OR Array of links
      default: ""
    },
    interests: {
      type: [String],
      default: ""
    }
    ,
    // Wishlist for user: courses, contests and blogs
    wishlist: {
      courses: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Course',
        },
      ],
      contests: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Contest',
        },
      ],
      blogs: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'BlogPost',
        },
      ],
      default: { courses: [], contests: [], blogs: [] },
    },

    // Privacy settings
    privacySettings: {
      profileVisibility: {
        type: String,
        enum: ['public', 'private'],
        default: 'public',
      },
      showEmail: {
        type: Boolean,
        default: false,
      },
      showActivity: {
        type: Boolean,
        default: true,
      },
      allowMessages: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Hide sensitive fields in JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

const User = mongoose.model('User', userSchema);

export default User;
