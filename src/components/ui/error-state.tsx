import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Alert } from "@/components/ui/alert";

interface ErrorStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function ErrorState({ title, description, action }: ErrorStateProps) {
  return (
    <Alert variant="danger" role="alert">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="space-y-2">
        <p className="font-semibold">{title}</p>
        {description && <p className="text-sm">{description}</p>}
        {action && <div>{action}</div>}
      </div>
    </Alert>
  );
}
