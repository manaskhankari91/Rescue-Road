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
} from "@/components/ui/alert-dialog";

/**
 * Demo-only safety flow. Nothing is dialled or reported — the confirmation is
 * purely UI so a real emergency integration can be wired in later.
 */
export function EmergencyDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-3xl">
        <AlertDialogHeader>
          <AlertDialogTitle>Need emergency assistance?</AlertDialogTitle>
          <AlertDialogDescription>
            This demo does not contact emergency services. In the live app, our safety team and your
            emergency contact would be alerted with your location.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-12 rounded-2xl font-semibold">Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() =>
              toast.success("Safety team notified", {
                description: "Simulated emergency assistance request for this demo.",
              })
            }
            className="h-12 rounded-2xl bg-destructive font-semibold text-destructive-foreground hover:bg-destructive/90"
          >
            Emergency Assistance
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
