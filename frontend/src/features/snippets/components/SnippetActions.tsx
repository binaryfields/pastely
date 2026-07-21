import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, EllipsisVertical, Link2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";
import { Button, buttonVariants } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";
import { useAuth } from "@/features/auth/hooks";
import { useDeleteSnippet } from "../hooks";
import type { Snippet } from "../api";

interface SnippetActionsProps {
  snippet: Snippet;
}

export function SnippetActions({ snippet }: SnippetActionsProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const deleteSnippet = useDeleteSnippet();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [shared, setShared] = useState(false);

  const isOwner = user && snippet.username === user.username;

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setShared(true);
    toast.success("Link copied to clipboard");
    window.setTimeout(() => setShared(false), 1500);
  };

  const handleDelete = () => {
    deleteSnippet.mutate(snippet.id, {
      onSuccess: () => navigate("/dashboard"),
    });
  };

  return (
    <>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={handleShare}>
          {shared ? (
            <Check className="size-4 text-primary" />
          ) : (
            <Link2 className="size-4" />
          )}
          Share
        </Button>
        {isOwner && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon-sm" title="More actions">
                <EllipsisVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="size-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete snippet</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this snippet? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteSnippet.isPending}
              className={cn(
                buttonVariants({ variant: "destructive" }),
                "bg-destructive text-white hover:bg-destructive/90",
              )}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
