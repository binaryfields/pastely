import { useState } from "react";
import { describeError, isApiError } from "@/shared/api/errors";
import { useOnline } from "@/shared/hooks/use-online";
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
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";
import { useDeleteSnippet } from "../../queries";

interface DeleteDialogProps {
  snippetId: string;
  title: string;
  onDeleted: (result: { alreadyGone: boolean }) => void;
  onRequireSignIn: (reason?: "expired") => void;
  /** A custom trigger; `null` renders none, for a dialog opened from a menu (PRD R-14). */
  trigger?: React.ReactNode;
  /** Controlled mode, for a dialog opened from outside. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Delete with confirmation and the error states from PRD R-7a. */
export function DeleteDialog({
  snippetId,
  title,
  onDeleted,
  onRequireSignIn,
  trigger,
  open: openProp,
  onOpenChange,
}: DeleteDialogProps) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  const [error, setError] = useState<string | null>(null);
  const mutation = useDeleteSnippet();
  const online = useOnline();

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      {trigger !== null && (
        <AlertDialogTrigger asChild>
          {trigger ?? (
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive border-danger-border"
            >
              Delete
            </Button>
          )}
        </AlertDialogTrigger>
      )}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this snippet?</AlertDialogTitle>
          <AlertDialogDescription>
            “{title}” will be removed for everyone. This can't be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11">Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 h-11"
            disabled={mutation.isPending || !online}
            onClick={(event) => {
              event.preventDefault();
              setError(null);
              mutation.mutate(snippetId, {
                onSuccess: (result) => {
                  setOpen(false);
                  onDeleted(result);
                },
                onError: (err) => {
                  if (isApiError(err, "unauthorized")) onRequireSignIn("expired");
                  else if (isApiError(err, "forbidden")) setError("You can only delete your own snippets.");
                  else setError(describeError(err));
                },
              });
            }}
          >
            {mutation.isPending ? "Deleting…" : error ? "Retry" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
