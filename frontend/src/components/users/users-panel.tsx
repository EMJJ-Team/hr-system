"use client";

import { FormEvent, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useGetUsersQuery, useSignUpMutation } from "@/generated";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return "Хэрэглэгч үүсгэхэд алдаа гарлаа";
}

export function UsersPanel() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keyword, setKeyword] = useState("");

  const { data, loading, error, refetch } = useGetUsersQuery();
  // signUp-ийг шууд дуудна: токеныг хадгалахгүй тул одоогийн session өөрчлөгдөхгүй
  const [createUser, { loading: creating }] = useSignUpMutation();

  const list = useMemo(() => {
    const users = data?.getUsers ?? [];
    const q = keyword.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [data, keyword]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (password.length < 6) {
      toast.error("Нууц үг дор хаяж 6 тэмдэгттэй байх ёстой");
      return;
    }

    try {
      await createUser({
        variables: { name: name.trim(), email: email.trim(), password },
      });
      toast.success("Хэрэглэгч үүслээ");
      setName("");
      setEmail("");
      setPassword("");
      await refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Users</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6">
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-4">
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
          <div className="grid gap-2 sm:col-span-1">
            <Label htmlFor="user-password">Password</Label>
            <Input
              id="user-password"
              type="password"
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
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
          {list.map((user) => (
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