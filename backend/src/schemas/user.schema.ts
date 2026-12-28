import { gql } from "graphql-tag";

export const userTypeDefs = gql`

  scalar Date

  type User {
    id: ID!
    name: String!
    email: String!
    phone: String
    departmentId: ID
    department: Department
    roleCodes: [String!]!
    createdAt: Date!
  }

  input CreateUserInput {
    name: String!
    email: String!
    phone: String
    password: String!
    departmentId: ID
    roleCodes: [String!]
  }
  
  input UpdateUserInput {
    name: String
    email: String
    phone: String
    password: String
    currentPassword: String
    departmentId: ID
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    getUsers: [User!]!
    getUserById(userId: ID!): User!
  }

  type Mutation {
    signUp(name: String!, email: String!, phone: String, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    createUser(input: CreateUserInput!): User!
    updateUser(userId: ID!, input: UpdateUserInput!): User!
    assignUserDepartment(userId: ID!, departmentId: ID): User!
    deleteUser(userId: ID!): Boolean!
  }
`;