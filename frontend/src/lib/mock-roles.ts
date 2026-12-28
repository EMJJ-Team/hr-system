export type Permission =
  | "users.read"
  | "users.write"
  | "news.read"
  | "news.write"
  | "payroll.read"
  | "payroll.write"
  | "reports.read"
  | "settings.write"
  | "departments.write"
  | "roles.write";

export type Role = {
  id: string;
  name: string;
  code: string;
  description: string;
  permissions: Permission[];
  userCount: number;
  system?: boolean;
};

export const PERMISSION_LABELS: Record<Permission, string> = {
  "users.read": "Ажилтнуудыг харах",
  "users.write": "Ажилтан засах",
  "news.read": "Мэдээлэл харах",
  "news.write": "Мэдээлэл үүсгэх",
  "payroll.read": "Цалин харах",
  "payroll.write": "Цалин засах",
  "reports.read": "Тайлан харах",
  "settings.write": "Тохиргоо засах",
  "departments.write": "Алба/хэлтэс удирдах",
  "roles.write": "Эрх удирдах",
};

export const ALL_PERMISSIONS = Object.keys(PERMISSION_LABELS) as Permission[];

export const mockRoles: Role[] = [
  {
    id: "role-admin",
    name: "Системийн админ",
    code: "ADMIN",
    description: "Бүх модуль, тохиргоо, эрхэд бүрэн хандах эрхтэй",
    permissions: [...ALL_PERMISSIONS],
    userCount: 2,
    system: true,
  },
  {
    id: "role-hr",
    name: "HR менежер",
    code: "HR_MANAGER",
    description: "Ажилтнууд, мэдээлэл, алба хэлтэс, тайланг удирдана",
    permissions: [
      "users.read",
      "users.write",
      "news.read",
      "news.write",
      "reports.read",
      "departments.write",
      "payroll.read",
    ],
    userCount: 4,
  },
  {
    id: "role-manager",
    name: "Албаны менежер",
    code: "DEPT_MANAGER",
    description: "Өөрийн албаны ажилтнууд, тайлан, мэдээллийг харна",
    permissions: ["users.read", "news.read", "reports.read", "payroll.read"],
    userCount: 8,
  },
  {
    id: "role-employee",
    name: "Ажилтан",
    code: "EMPLOYEE",
    description: "Өөрийн мэдээлэл, хүсэлт, цалингийн хуулга харна",
    permissions: ["news.read", "payroll.read"],
    userCount: 56,
    system: true,
  },
];
