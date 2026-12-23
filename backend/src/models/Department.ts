import { model, Model, models, Schema, Types } from "mongoose";

type Department = {
  name: string;
  description: string;
  parentId: Types.ObjectId | null;
  unitType: string;
  createdAt: Date;
  updatedAt: Date;
};

const departmentSchema = new Schema<Department>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      default: null,
      index: true,
    },
    unitType: {
      type: String,
      enum: ["DIRECTION", "ALBA", "TASAG", "POSITION"],
      default: "DIRECTION",
    },
  },
  { timestamps: true }
);

const existingUnitTypePath = models["Department"]?.schema.path("unitType") as
  | { enumValues?: string[] }
  | undefined;
const existingDescPath = models["Department"]?.schema.path("description") as
  | { isRequired?: boolean }
  | undefined;

if (
  models["Department"] &&
  (!models["Department"].schema.path("parentId") ||
    !existingUnitTypePath?.enumValues?.includes("POSITION") ||
    existingDescPath?.isRequired)
) {
  delete models["Department"];
}

export const Department: Model<Department> =
  (models["Department"] as Model<Department>) ||
  model<Department>("Department", departmentSchema);
