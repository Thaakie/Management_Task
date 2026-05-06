const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function exportTasksPDF(token: string) {
  const response = await fetch(`${API_BASE_URL}/export/pdf/tasks`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) throw new Error("Failed to export tasks PDF");

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Tasks_Report_${new Date().toISOString().split('T')[0]}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function exportDashboardPDF(token: string) {
  const response = await fetch(`${API_BASE_URL}/export/pdf/dashboard`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) throw new Error("Failed to export dashboard PDF");

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Dashboard_Report_${new Date().toISOString().split('T')[0]}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function exportGroupPDF(groupId: number, groupName: string, token: string) {
  const response = await fetch(`${API_BASE_URL}/export/pdf/groups/${groupId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) throw new Error("Failed to export group PDF");

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Group_${groupName}_Report.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
