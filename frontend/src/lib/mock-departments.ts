export type Department = {
  id: string;
  name: string;
  code: string;
  description: string;
  head: string;
  employeeCount: number;
  parentId?: string | null;
  active: boolean;
};

export const mockDepartments: Department[] = [
  {
    id: "dept-hr",
    name: "Хүний нөөцийн алба",
    code: "HR",
    description: "Ажилтан авах, сургалт, дотоод журам, KPI",
    head: "Болдбаатар Д.",
    employeeCount: 6,
    parentId: null,
    active: true,
  },
  {
    id: "dept-finance",
    name: "Санхүүгийн алба",
    code: "FIN",
    description: "Цалин, төсөв, санхүүгийн тайлан",
    head: "Оюунчимэг С.",
    employeeCount: 9,
    parentId: null,
    active: true,
  },
  {
    id: "dept-it",
    name: "Мэдээллийн технологийн хэлтэс",
    code: "IT",
    description: "Систем, дэд бүтэц, хэрэглэгчийн дэмжлэг",
    head: "Гантулга Б.",
    employeeCount: 7,
    parentId: null,
    active: true,
  },
  {
    id: "dept-ops",
    name: "Үйл ажиллагааны алба",
    code: "OPS",
    description: "Өдөр тутмын үйл ажиллагаа, зохион байгуулалт",
    head: "Энхтуяа М.",
    employeeCount: 14,
    parentId: null,
    active: true,
  },
  {
    id: "dept-sales",
    name: "Борлуулалтын хэлтэс",
    code: "SALES",
    description: "Харилцагч, борлуулалт, захиалга",
    head: "Бат-Эрдэнэ Т.",
    employeeCount: 11,
    parentId: "dept-ops",
    active: true,
  },
  {
    id: "dept-clinic",
    name: "Эмнэлгийн үйлчилгээний алба",
    code: "CLINIC",
    description: "Эмнэлгийн үйлчилгээ, эмч, сувилагчдын зохион байгуулалт",
    head: "Долгормаа Н.",
    employeeCount: 32,
    parentId: null,
    active: true,
  },
];
