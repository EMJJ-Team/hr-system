import { gql } from "graphql-tag";

export const departmentTypeDefs = gql`
  scalar Date

  type Department {
    id: ID!
    name: String!
    description: String!
    parentId: ID
    unitType: String!
    createdAt: Date!
    updatedAt: Date!
  }

  input createDepartmentInput {
    name: String!
    description: String
    parentId: ID
    unitType: String
  }

  input updateDepartmentInput {
    name: String
    description: String
    parentId: ID
    unitType: String
  }

  type Query {
    getDepartments: [Department!]!
    getDepartmentById(id: ID!): Department
  }

  type Mutation {
    createDepartment(input: createDepartmentInput!): Department!
    updateDepartment(id: ID!, input: updateDepartmentInput!): Department!
    deleteDepartment(id: ID!): Boolean!
  }
`;
