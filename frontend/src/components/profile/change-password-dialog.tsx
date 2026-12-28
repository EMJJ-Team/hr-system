"use client";

import { FormEvent, useState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "react-toastify";
import { useUpdateUserMutation } from "@/generated";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MIN_PASSWORD_LENGTH = 6;

export function ChangePasswordDialog({
  userId,
  userName,
  isOwnProfile,
}: {
  userId: string;
  userName: string;
  isOwnProfile: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [updateUser, { loading }] = useUpdateUserMutation();

  function close() {
    setOpen(false);
    setCurrentPassword("");
    setPassword("");
    setConfirm("");
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) {
      toast.error(`Нууц үг дор хаяж ${MIN_PASSWORD_LENGTH} тэмдэгттэй байх ёстой`);
      return;
    }
    if (password !== confirm) {
      toast.error("Шинэ нууц үг таарахгүй байна");
      return;
    }

    try {
      await updateUser({
        variables: {
          userId,
          input: { password, ...(isOwnProfile ? { currentPassword } : {}) },
        },
      });
      toast.success("Нууц үг солигдлоо");
      close();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Нууц үг солиход алдаа гарлаа");
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 shrink-0 gap-1.5"
        onClick={() => setOpen(true)}
      >
        <KeyRound className="size-3.5" />
        Нууц үг солих
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next && !loading) close();
        }}
      >
        <DialogContent className="sm:max-w-md" showCloseButton>
          <DialogHeader>
            <DialogTitle>Нууц үг солих</DialogTitle>
            <DialogDescription>
              {isOwnProfile
                ? "Одоогийн нууц үгээ баталгаажуулаад шинэ нууц үгээ оруулна уу"
                : `${userName} ажилтанд шинэ нууц үг тохируулна`}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="grid gap-3.5">
            {isOwnProfile ? (
              <div className="grid gap-1.5">
                <Label htmlFor="current-password" className="text-xs">
                  Одоогийн нууц үг
                </Label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
            ) : null}
            <div className="grid gap-1.5">
              <Label htmlFor="new-password" className="text-xs">
                Шинэ нууц үг
              </Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="confirm-password" className="text-xs">
                Шинэ нууц үг давтах
              </Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <DialogClose
                render={
                  <Button type="button" variant="outline" size="sm" disabled={loading} />
                }
              >
                Болих
              </DialogClose>
              <Button type="submit" size="sm" disabled={loading}>
                {loading ? "Хадгалж байна…" : "Хадгалах"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
