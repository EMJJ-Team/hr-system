import { model, Model, models, Schema } from "mongoose";

type Department = {
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const departmentSchema = new Schema<Department>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  }, { timestamps: true }
);

export const Department: Model<Department> = models["Department"] || model("Department", departmentSchema);