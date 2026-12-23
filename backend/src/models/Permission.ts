import { model, Model, models, Schema } from "mongoose";
import type { PermissionCategory } from "@/constants/permissions";

export type PermissionDoc = {
  code: string;
  name: string;
  category: PermissionCategory;
  module: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
};

const permissionSchema = new Schema<PermissionDoc>(
  {
    code: { type: String, required: true, unique: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["SIDEBAR_MENU", "MODULE", "SYSTEM"],
      index: true,
    },
    module: { type: String, required: true, trim: true, index: true },
    order: { type: Number, required: true, index: true },
  },
  { timestamps: true }
);

export const Permission: Model<PermissionDoc> =
  (models["Permission"] as Model<PermissionDoc>) ||
  model<PermissionDoc>("Permission", permissionSchema);
