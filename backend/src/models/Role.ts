import { model, Model, models, Schema } from "mongoose";

export type RoleDoc = {
  code: string;
  name: string;
  description: string;
  permissionCodes: string[];
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
};

const roleSchema = new Schema<RoleDoc>(
  {
    code: { type: String, required: true, unique: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    permissionCodes: { type: [String], default: [] },
    isSystem: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Role: Model<RoleDoc> =
  (models["Role"] as Model<RoleDoc>) || model<RoleDoc>("Role", roleSchema);
