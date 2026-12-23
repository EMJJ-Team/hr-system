import { gql } from "graphql-tag";

export const permissionTypeDefs = gql`
  type Permission {
    id: ID!
    code: String!
    name: String!
    category: String!
    module: String!
    order: Int!
  }

  type Role {
    id: ID!
    code: String!
    name: String!
    description: String!
    permissionCodes: [String!]!
    isSystem: Boolean!
  }

  extend type Query {
    getPermissions(category: String, module: String): [Permission!]!
    getMenuPermissions: [Permission!]!
    getMyPermissions: [Permission!]!
    getRoles: [Role!]!
  }

  extend type Mutation {
    seedPermissions: Boolean!
    createRole(name: String!, description: String, permissionCodes: [String!]!): Role!
    updateRolePermissions(roleCode: String!, permissionCodes: [String!]!): Role!
    deleteRole(roleCode: String!): Boolean!
    assignUserRoles(userId: ID!, roleCodes: [String!]!): User!
  }
`;
