import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Loader2, Lock, LogOut, ShieldCheck, Trash2, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { hashPassword } from "../crypto";
import {
  clearSession,
  deleteAllMessages,
  getUserById,
  updateUser,
} from "../storage";

interface Props {
  open: boolean;
  onClose: () => void;
  userId: string;
  onLogout: () => void;
  onUsernameChange: (newUsername: string) => void;
}

export default function SettingsPanel({
  open,
  onClose,
  userId,
  onLogout,
  onUsernameChange,
}: Props) {
  const user = getUserById(userId);
  const [newUsername, setNewUsername] = useState(user?.username ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingUsername, setSavingUsername] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleSaveUsername() {
    if (!newUsername.trim()) {
      toast.error("Username cannot be empty");
      return;
    }
    setSavingUsername(true);
    try {
      updateUser(userId, { username: newUsername.trim() });
      onUsernameChange(newUsername.trim());
      toast.success("Username updated successfully");
    } finally {
      setSavingUsername(false);
    }
  }

  async function handleSavePassword() {
    if (!newPassword) {
      toast.error("Password cannot be empty");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setSavingPassword(true);
    try {
      const hash = await hashPassword(newPassword);
      updateUser(userId, { passwordHash: hash });
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated successfully");
    } finally {
      setSavingPassword(false);
    }
  }

  function handleDeleteAllChats() {
    deleteAllMessages();
    toast.success("All chats deleted permanently");
  }

  function handleLogout() {
    clearSession();
    onLogout();
    onClose();
  }

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md p-0 slide-in-right"
        data-ocid="settings.panel"
      >
        {/* Header */}
        <div className="chat-header px-6 py-5">
          <SheetHeader>
            <SheetTitle className="text-white font-display text-xl flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              Settings
            </SheetTitle>
          </SheetHeader>
          <p className="text-white/70 text-xs mt-1">
            Manage your account & privacy
          </p>
        </div>

        <div className="overflow-y-auto h-full pb-24">
          <div className="px-6 py-6 space-y-6">
            {/* Profile section */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-2xl font-display font-black text-primary">
                    {(user?.username ?? "?").charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-display font-bold text-foreground text-lg">
                    {user?.username}
                  </p>
                  <p className="text-xs text-muted-foreground">DunkiT Member</p>
                </div>
              </div>

              <Separator className="mb-5" />

              {/* Change Username */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-display font-semibold text-foreground">
                  <User className="h-4 w-4 text-primary" />
                  Change Username
                </div>
                <Input
                  data-ocid="settings.username_input"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="New username"
                  className="rounded-xl h-11"
                />
                <Button
                  data-ocid="settings.save_username_button"
                  onClick={handleSaveUsername}
                  disabled={savingUsername}
                  className="w-full rounded-xl h-10 bg-primary hover:bg-primary/90"
                >
                  {savingUsername ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Save Username
                </Button>
              </div>
            </div>

            <Separator />

            {/* Change Password */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-display font-semibold text-foreground">
                <Lock className="h-4 w-4 text-primary" />
                Change Password
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  New Password
                </Label>
                <Input
                  data-ocid="settings.password_input"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  className="rounded-xl h-11"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Confirm Password
                </Label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="rounded-xl h-11"
                />
              </div>
              <Button
                data-ocid="settings.save_password_button"
                onClick={handleSavePassword}
                disabled={savingPassword}
                className="w-full rounded-xl h-10 bg-primary hover:bg-primary/90"
              >
                {savingPassword ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Save Password
              </Button>
            </div>

            <Separator />

            {/* Danger Zone */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-display font-semibold text-destructive">
                <Trash2 className="h-4 w-4" />
                Danger Zone
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    data-ocid="settings.delete_chats_button"
                    variant="outline"
                    className="w-full rounded-xl h-10 border-destructive/30 text-destructive hover:bg-destructive/5 hover:border-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete All Chats Forever
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent
                  data-ocid="settings.delete_confirm_dialog"
                  className="rounded-2xl"
                >
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-display">
                      Delete All Chats?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all messages. This action
                      cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel
                      data-ocid="settings.cancel_button"
                      className="rounded-xl"
                    >
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      data-ocid="settings.confirm_button"
                      onClick={handleDeleteAllChats}
                      className="rounded-xl bg-destructive hover:bg-destructive/90"
                    >
                      Delete Forever
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <Button
                data-ocid="settings.logout_button"
                variant="ghost"
                className="w-full rounded-xl h-10 text-muted-foreground hover:text-foreground hover:bg-muted"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log Out
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
