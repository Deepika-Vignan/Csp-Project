export type Role = "resident" | "admin" | "moderator";

export type IssueStatus =
  | "Submitted"
  | "Under Review"
  | "In Progress"
  | "Resolved"
  | "Rejected"
  | "Reopened";

export const ISSUE_STATUSES: IssueStatus[] = [
  "Submitted",
  "Under Review",
  "In Progress",
  "Resolved",
  "Rejected",
  "Reopened",
];

export const ISSUE_CATEGORIES = [
  "Roads and Infrastructure",
  "Water Supply",
  "Electricity",
  "Drainage",
  "Waste Management and Sanitation",
  "Public Safety",
  "Environment",
  "Public Facilities",
  "Other",
] as const;

export const SEVERITY_LEVELS = ["Low", "Medium", "High", "Critical"] as const;

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
  phone: string | null;
  active: boolean;
  created_at: string;
}

export interface Issue {
  id: string;
  report_id: string;
  resident_id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  locality: string;
  address: string;
  image_path: string | null;
  status: IssueStatus;
  created_at: string;
  updated_at: string;
}

export interface IssueUpdate {
  id: string;
  issue_id: string;
  status: IssueStatus | null;
  remark: string | null;
  updated_by: string | null;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author_id: string | null;
  created_at: string;
}

export const COMMUNITY = {
  name: "Sheela Nagar",
  city: "Visakhapatnam",
  state: "Andhra Pradesh",
  country: "India",
};

export const LOCALITIES = [
  "Sheela Nagar Main",
  "Sheela Nagar Phase 1",
  "Sheela Nagar Phase 2",
  "Naval Area",
  "Daspalla Hills",
  "RK Beach Road",
  "Other",
];
