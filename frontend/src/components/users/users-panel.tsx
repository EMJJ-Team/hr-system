"use client";

import { FormEvent, useState } from "react";
import {
  useCreateUserMutation,
  useGetUsersQuery,
  useSearchUsersQuery,
} from "@/generated";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function UsersPanel() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [keyword, setKeyword] = useState("");

  const { data, loading, error, refetch } = useGetUsersQuery();
  const { data: searchData } = useSearchUsersQuery({
    variables: { keyword },
    skip: keyword.trim().length === 0,
  });
  const [createUser, { loading: creating }] = useCreateUserMutation();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    await createUser({ variables: { name: name.trim(), email: email.trim() } });
    setName("");
    setEmail("");
    await refetch();
  }

  const list = keyword.trim() ? searchData?.searchUsers : data?.users;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Users</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6">
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-3">
          <div className="grid gap-2 sm:col-span-1">
            <Label htmlFor="user-name">Name</Label>
            <Input
              id="user-name"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-2 sm:col-span-1">
            <Label htmlFor="user-email">Email</Label>
            <Input
              id="user-email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={creating} className="w-full">
              {creating ? "Creating…" : "Create user"}
            </Button>
          </div>
        </form>

        <div className="grid gap-2">
          <Label htmlFor="search">Search</Label>
          <Input
            id="search"
            placeholder="Search users…"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>

        {loading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        <ul className="grid gap-3">
          {list?.map((user) => (
            <li key={user.id} className="rounded-lg border p-3">
              <p className="font-medium">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
