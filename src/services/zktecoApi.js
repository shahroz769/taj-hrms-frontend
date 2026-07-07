import API from "./api";

export const fetchZktecoStats = async () => {
  const res = await API.get("/api/zkteco/stats");
  return res.data;
};

export const fetchZktecoDevices = async () => {
  const res = await API.get("/api/zkteco/devices");
  return res.data;
};

export const fetchZktecoDevice = async (id) => {
  const res = await API.get(`/api/zkteco/devices/${id}`);
  return res.data;
};

export const createZktecoDevice = async (payload) => {
  const res = await API.post("/api/zkteco/devices", payload);
  return res.data;
};

export const updateZktecoDevice = async (id, payload) => {
  const res = await API.put(`/api/zkteco/devices/${id}`, payload);
  return res.data;
};

export const deleteZktecoDevice = async (id) => {
  const res = await API.delete(`/api/zkteco/devices/${id}`);
  return res.data;
};

export const fetchZktecoLogs = async (params = {}) => {
  const res = await API.get("/api/zkteco/logs", { params });
  return res.data;
};

export const retryZktecoLogs = async (logIds) => {
  const res = await API.post("/api/zkteco/logs/retry", { logIds });
  return res.data;
};

export const fetchUnmatchedPins = async () => {
  const res = await API.get("/api/zkteco/unmatched-pins");
  return res.data;
};

export const assignEmployeePin = async (employeeId, pin) => {
  const res = await API.put(`/api/zkteco/employees/${employeeId}/pin`, { pin });
  return res.data;
};

export const requestAttlogSync = async (deviceId) => {
  const res = await API.post(`/api/zkteco/devices/${deviceId}/request-attlog-sync`);
  return res.data;
};
