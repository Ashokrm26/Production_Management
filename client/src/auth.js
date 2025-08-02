export const saveAuth = ({ token, role, name }) => {
  localStorage.setItem("token", token);
  localStorage.setItem("role", role);
  localStorage.setItem("name", name);
};

export const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("name");
};

export const getRole = () => localStorage.getItem("role");
export const isAuthed = () => !!localStorage.getItem("token");
