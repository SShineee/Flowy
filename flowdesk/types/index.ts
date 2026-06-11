import type { Prisma } from "@prisma/client";

export type {
  User,
  Department,
  Workflow,
  WorkflowStep,
  FormTemplate,
  Request,
  RequestStep,
  Notification,
  AuditLog,
  Role,
  ApproverType,
  ConditionOperator,
  RequestStatus,
  RequestStepStatus,
} from "@prisma/client";

/** Standard return shape for all server actions. */
export type ActionResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

/** Standard shape for all API route responses. */
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

/** A single field definition inside FormTemplate.fields (Json). */
export type FormFieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "date"
  | "file";

export interface FormField {
  name: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  options?: string[];
}

/** Navigation item used by the role-aware sidebar. */
export interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles: import("@prisma/client").Role[];
  /** When set, sidebar renders a count badge (e.g. pending approvals). */
  badge?: "approvals";
}

// ── Common composite query payloads ───────────────────────────

export type RequestWithRelations = Prisma.RequestGetPayload<{
  include: {
    workflow: true;
    requester: { include: { department: true } };
    steps: {
      include: { workflowStep: true; assignee: true };
    };
  };
}>;

export type RequestStepWithRelations = Prisma.RequestStepGetPayload<{
  include: {
    workflowStep: true;
    assignee: true;
    request: {
      include: {
        workflow: true;
        requester: { include: { department: true } };
      };
    };
  };
}>;

export type WorkflowWithRelations = Prisma.WorkflowGetPayload<{
  include: {
    steps: true;
    formTemplate: true;
    _count: { select: { requests: true } };
  };
}>;
