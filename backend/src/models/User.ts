import { model, Model, models, Schema, Types } from "mongoose";

type User = {
  name: string;
  email: string;
  phone: string;
  password: string;
  departmentId: Types.ObjectId | null;
  roleCodes: string[];
  createdAt: Date;
  updatedAt: Date;
};

const userSchema = new Schema<User>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, default: "", trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      default: null,
      index: true, // албаар нь хайхад хурдан болгоно
    },
    roleCodes: {
      type: [String],
      default: ["EMPLOYEE"],
    },
  },
  { timestamps: true }
);

const existingUserModel = models["User"] as Model<User> | undefined;
if (existingUserModel && !existingUserModel.schema.path("phone")) {
  delete models["User"];
}

export const User: Model<User> =
  (models["User"] as Model<User>) || model<User>("User", userSchema);