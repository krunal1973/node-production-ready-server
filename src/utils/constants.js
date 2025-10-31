export const UserRolesEnum = {
  ADMIN: "admin",
  PROJECT_ADMIN: "project_admin", // 🔧 small typo fixed here
  MEMBER: "member",
};

export const AvailableUserRole = Object.values(UserRolesEnum);
// ['admin', 'project_admin', 'member']

export const TaskStatusEnum = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  DONE: "done",
};

export const AvailableTaskStatus = Object.values(TaskStatusEnum);
// ['todo', 'in_progress', 'done']
