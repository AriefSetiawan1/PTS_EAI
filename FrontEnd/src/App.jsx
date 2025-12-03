import { useMemo, useState } from "react";
import "./App.css";

const defaultApiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000";

const entityConfigs = {
     buses: { path: "/api/buses", label: "Bus", requireAuth: true },
     routes: { path: "/api/routes", label: "Rute", requireAuth: true },
     schedules: { path: "/api/schedules", label: "Jadwal", requireAuth: true },
     trackings: { path: "/api/trackings", label: "Tracking", requireAuth: false },
};

const emptyForms = {
     register: { name: "", email: "", password: "", role: "passenger" },
     login: { email: "", password: "" },
     bus: { bus_number: "", capacity: "", status: "active" },
     route: { origin: "", destination: "", distance_km: "", estimated_time_minutes: "" },
     schedule: { bus_id: "", route_id: "", departure_time: "", arrival_time: "" },
     tracking: { bus_id: "", latitude: "", longitude: "", speed: "", status: "on-time" },
};

const toSqlDateTime = (value) => {
     if (!value) return "";
     const normalized = value.replace("T", " ");
     return normalized.length === 16 ? `${normalized}:00` : normalized;
};

const DataTable = ({ rows }) => {
     if (!rows?.length) {
          return <p className="empty-state">Belum ada data untuk ditampilkan.</p>;
     }

     const headers = Object.keys(rows[0]);

     return (
          <div className="table-wrapper">
               <table>
                    <thead>
                         <tr>
                              {headers.map((key) => (
                                   <th key={key}>{key.replace(/_/g, " ")}</th>
                              ))}
                         </tr>
                    </thead>
                    <tbody>
                         {rows.map((row, index) => {
                              const rowKey = row.id ?? row.bus_id ?? row.route_id ?? row.schedule_id ?? index;
                              return (
                                   <tr key={rowKey}>
                                        {headers.map((key) => (
                                             <td key={key}>{String(row[key] ?? "-")}</td>
                                        ))}
                                   </tr>
                              );
                         })}
                    </tbody>
               </table>
          </div>
     );
};

function App() {
     const [apiUrl, setApiUrl] = useState(defaultApiUrl);
     const normalizedApiUrl = useMemo(() => apiUrl.replace(/\/+$/, ""), [apiUrl]);

     const [token, setToken] = useState("");
     const [userPayload, setUserPayload] = useState(null);
     const [notice, setNotice] = useState(null);
     const [loadingFlags, setLoadingFlags] = useState({});
     const [datasets, setDatasets] = useState({
          buses: [],
          routes: [],
          schedules: [],
          trackings: [],
     });

     const [registerForm, setRegisterForm] = useState(emptyForms.register);
     const [loginForm, setLoginForm] = useState(emptyForms.login);
     const [busForm, setBusForm] = useState(emptyForms.bus);
     const [routeForm, setRouteForm] = useState(emptyForms.route);
     const [scheduleForm, setScheduleForm] = useState(emptyForms.schedule);
     const [trackingForm, setTrackingForm] = useState(emptyForms.tracking);

     const notify = (type, message) => setNotice({ type, message, timestamp: Date.now() });

     const decodeToken = (jwtToken) => {
          try {
               const payload = jwtToken.split(".")[1];
               return JSON.parse(atob(payload));
          } catch {
               return null;
          }
     };

     const withLoader = async (key, fn) => {
          setLoadingFlags((prev) => ({ ...prev, [key]: true }));
          try {
               return await fn();
          } finally {
               setLoadingFlags((prev) => ({ ...prev, [key]: false }));
          }
     };

     const request = async (path, { method = "GET", body, requireAuth = false } = {}) => {
          if (!normalizedApiUrl) {
               throw new Error("Isi API Base URL terlebih dahulu.");
          }

          if (requireAuth && !token) {
               throw new Error("Silakan login terlebih dahulu untuk aksi ini.");
          }

          const headers = { "Content-Type": "application/json" };

          if (token) {
               headers.Authorization = `Bearer ${token}`;
          }

          const response = await fetch(`${normalizedApiUrl}${path}`, {
               method,
               headers,
               body: body ? JSON.stringify(body) : undefined,
          });

          const isJson = response.headers.get("content-type")?.includes("application/json");
          const data = isJson ? await response.json() : await response.text();

          if (!response.ok) {
               const message = typeof data === "string" ? data : data?.message || "Permintaan gagal.";
               throw new Error(message);
          }

          return data;
     };

     const refreshEntity = async (entityKey) => {
          const config = entityConfigs[entityKey];
          if (!config) return;

          const data = await request(config.path, { requireAuth: config.requireAuth });
          setDatasets((prev) => ({
               ...prev,
               [entityKey]: Array.isArray(data) ? data : [data],
          }));
     };

     const fetchEntity = (entityKey) =>
          withLoader(`fetch-${entityKey}`, async () => {
               try {
                    await refreshEntity(entityKey);
                    notify("success", `Data ${entityConfigs[entityKey].label} berhasil dimuat.`);
               } catch (error) {
                    notify("error", error.message);
               }
          });

     const testConnection = () =>
          withLoader("connection", async () => {
               try {
                    const res = await request("/api/users/test-db");
                    notify("success", res.message || "Koneksi gateway berhasil.");
               } catch (error) {
                    notify("error", error.message);
               }
          });

     const registerUser = (event) => {
          event.preventDefault();
          withLoader("register", async () => {
               try {
                    await request("/api/users/register", { method: "POST", body: registerForm });
                    notify("success", "Registrasi berhasil. Silakan login.");
                    setRegisterForm(emptyForms.register);
               } catch (error) {
                    notify("error", error.message);
               }
          });
     };

     const loginUser = (event) => {
          event.preventDefault();
          withLoader("login", async () => {
               try {
                    const res = await request("/api/users/login", { method: "POST", body: loginForm });
                    setToken(res.token);
                    const payload = decodeToken(res.token);
                    setUserPayload(payload);
                    notify("success", `Login sebagai ${payload?.role || "user"}.`);
                    setLoginForm(emptyForms.login);
               } catch (error) {
                    notify("error", error.message);
               }
          });
     };

     const logout = () => {
          setToken("");
          setUserPayload(null);
          notify("info", "Berhasil logout.");
     };

     const createBus = (event) => {
          event.preventDefault();
          withLoader("createBus", async () => {
               try {
                    const payload = {
                         ...busForm,
                         capacity: Number(busForm.capacity),
                    };
                    await request("/api/buses", { method: "POST", body: payload, requireAuth: true });
                    setBusForm(emptyForms.bus);
                    notify("success", "Bus baru ditambahkan.");
                    await refreshEntity("buses");
               } catch (error) {
                    notify("error", error.message);
               }
          });
     };

     const createRoute = (event) => {
          event.preventDefault();
          withLoader("createRoute", async () => {
               try {
                    const payload = {
                         ...routeForm,
                         distance_km: Number(routeForm.distance_km),
                         estimated_time_minutes: Number(routeForm.estimated_time_minutes),
                    };
                    await request("/api/routes", { method: "POST", body: payload, requireAuth: true });
                    setRouteForm(emptyForms.route);
                    notify("success", "Rute baru ditambahkan.");
                    await refreshEntity("routes");
               } catch (error) {
                    notify("error", error.message);
               }
          });
     };

     const createSchedule = (event) => {
          event.preventDefault();
          withLoader("createSchedule", async () => {
               try {
                    const payload = {
                         bus_id: Number(scheduleForm.bus_id),
                         route_id: Number(scheduleForm.route_id),
                         departure_time: toSqlDateTime(scheduleForm.departure_time),
                         arrival_time: toSqlDateTime(scheduleForm.arrival_time),
                    };
                    await request("/api/schedules", { method: "POST", body: payload, requireAuth: true });
                    setScheduleForm(emptyForms.schedule);
                    notify("success", "Jadwal berhasil dibuat.");
                    await refreshEntity("schedules");
               } catch (error) {
                    notify("error", error.message);
               }
          });
     };

     const upsertTracking = (event) => {
          event.preventDefault();
          withLoader("createTracking", async () => {
               try {
                    const payload = {
                         bus_id: Number(trackingForm.bus_id),
                         latitude: parseFloat(trackingForm.latitude),
                         longitude: parseFloat(trackingForm.longitude),
                         speed: parseFloat(trackingForm.speed),
                         status: trackingForm.status,
                    };
                    await request("/api/trackings", { method: "POST", body: payload, requireAuth: true });
                    setTrackingForm(emptyForms.tracking);
                    notify("success", "Data tracking diperbarui.");
                    await refreshEntity("trackings");
               } catch (error) {
                    notify("error", error.message);
               }
          });
     };

     const loading = (key) => Boolean(loadingFlags[key]);

     return (
          <div className="app">
               <header className="hero">
                    <div>
                         <p className="eyebrow">ExpressEAI</p>
                         <h1>Dashboard Integrasi Layanan</h1>
                         <p>
                              API Gateway menyatukan seluruh microservice. Gunakan panel ini untuk registrasi, autentikasi, dan
                              orkestrasi bus, rute, jadwal, serta pelacakan armada dalam satu layar.
                         </p>
                    </div>
                    <div className="api-url-control">
                         <label htmlFor="api-url">API Gateway URL</label>
                         <input
                              id="api-url"
                              placeholder="http://localhost:4000"
                              value={apiUrl}
                              onChange={(event) => setApiUrl(event.target.value)}
                         />
                         <button type="button" onClick={testConnection} disabled={loading("connection")}>
                              {loading("connection") ? "Menguji..." : "Uji Sambungan"}
                         </button>
                    </div>
               </header>

               {notice && (
                    <div className={`notice notice-${notice.type}`}>
                         <span>{notice.message}</span>
                         <button type="button" onClick={() => setNotice(null)} aria-label="Tutup notifikasi">
                              ×
                         </button>
                    </div>
               )}

               <section className="panel auth-panel">
                    <div className="panel-header">
                         <div>
                              <p className="eyebrow">Autentikasi</p>
                              <h2>Kelola akses pengguna</h2>
                              <p>Registrasi dilakukan sekali, login menyimpan token JWT agar API Gateway dapat meneruskan permintaan.</p>
                         </div>
                         {token && (
                              <div className="session-card">
                                   <p className="session-label">Session aktif</p>
                                   <p className="session-email">{userPayload?.email}</p>
                                   <p className="session-role">
                                        Role: <span className="badge">{userPayload?.role}</span>
                                   </p>
                                   <button type="button" onClick={logout} className="ghost-button">
                                        Logout
                                   </button>
                              </div>
                         )}
                    </div>
                    <div className="auth-grid">
                         <form onSubmit={registerUser}>
                              <h3>Registrasi</h3>
                              <label>
                                   Nama Lengkap
                                   <input
                                        name="name"
                                        value={registerForm.name}
                                        onChange={(event) => setRegisterForm((prev) => ({ ...prev, name: event.target.value }))}
                                        required
                                   />
                              </label>
                              <label>
                                   Email
                                   <input
                                        type="email"
                                        name="email"
                                        value={registerForm.email}
                                        onChange={(event) => setRegisterForm((prev) => ({ ...prev, email: event.target.value }))}
                                        required
                                   />
                              </label>
                              <label>
                                   Password
                                   <input
                                        type="password"
                                        name="password"
                                        value={registerForm.password}
                                        onChange={(event) => setRegisterForm((prev) => ({ ...prev, password: event.target.value }))}
                                        required
                                   />
                              </label>
                              <label>
                                   Role
                                   <select
                                        name="role"
                                        value={registerForm.role}
                                        onChange={(event) => setRegisterForm((prev) => ({ ...prev, role: event.target.value }))}
                                   >
                                        <option value="passenger">Passenger</option>
                                        <option value="admin">Admin</option>
                                   </select>
                              </label>
                              <button type="submit" disabled={loading("register")}>
                                   {loading("register") ? "Memproses..." : "Daftarkan Pengguna"}
                              </button>
                         </form>
                         <form onSubmit={loginUser}>
                              <h3>Login</h3>
                              <label>
                                   Email
                                   <input
                                        type="email"
                                        name="email"
                                        value={loginForm.email}
                                        onChange={(event) => setLoginForm((prev) => ({ ...prev, email: event.target.value }))}
                                        required
                                   />
                              </label>
                              <label>
                                   Password
                                   <input
                                        type="password"
                                        name="password"
                                        value={loginForm.password}
                                        onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))}
                                        required
                                   />
                              </label>
                              <button type="submit" disabled={loading("login")}>
                                   {loading("login") ? "Masuk..." : "Login & Simpan Token"}
                              </button>
                         </form>
                    </div>
               </section>

               <section className="panel">
                    <div className="panel-header">
                         <div>
                              <p className="eyebrow">Bus Service</p>
                              <h2>Inventori Armada</h2>
                         </div>
                         <div className="actions">
                              <button type="button" onClick={() => fetchEntity("buses")} disabled={loading("fetch-buses")}>
                                   {loading("fetch-buses") ? "Memuat..." : "Muat Data"}
                              </button>
                         </div>
                    </div>
                    <form onSubmit={createBus} className="form-grid">
                         <label>
                              Nomor Bus
                              <input
                                   name="bus_number"
                                   value={busForm.bus_number}
                                   onChange={(event) => setBusForm((prev) => ({ ...prev, bus_number: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Kapasitas
                              <input
                                   type="number"
                                   min="0"
                                   name="capacity"
                                   value={busForm.capacity}
                                   onChange={(event) => setBusForm((prev) => ({ ...prev, capacity: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Status
                              <select
                                   name="status"
                                   value={busForm.status}
                                   onChange={(event) => setBusForm((prev) => ({ ...prev, status: event.target.value }))}
                              >
                                   <option value="active">Active</option>
                                   <option value="maintenance">Maintenance</option>
                                   <option value="inactive">Inactive</option>
                              </select>
                         </label>
                         <button type="submit" className="full-width" disabled={loading("createBus")}>
                              {loading("createBus") ? "Menyimpan..." : "Tambah Bus"}
                         </button>
                    </form>
                    <DataTable rows={datasets.buses} />
               </section>

               <section className="panel">
                    <div className="panel-header">
                         <div>
                              <p className="eyebrow">Route Service</p>
                              <h2>Jalur Operasional</h2>
                         </div>
                         <div className="actions">
                              <button type="button" onClick={() => fetchEntity("routes")} disabled={loading("fetch-routes")}>
                                   {loading("fetch-routes") ? "Memuat..." : "Muat Data"}
                              </button>
                         </div>
                    </div>
                    <form onSubmit={createRoute} className="form-grid">
                         <label>
                              Origin
                              <input
                                   name="origin"
                                   value={routeForm.origin}
                                   onChange={(event) => setRouteForm((prev) => ({ ...prev, origin: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Destination
                              <input
                                   name="destination"
                                   value={routeForm.destination}
                                   onChange={(event) => setRouteForm((prev) => ({ ...prev, destination: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Jarak (km)
                              <input
                                   type="number"
                                   step="0.1"
                                   min="0"
                                   name="distance_km"
                                   value={routeForm.distance_km}
                                   onChange={(event) => setRouteForm((prev) => ({ ...prev, distance_km: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Estimasi Waktu (menit)
                              <input
                                   type="number"
                                   min="0"
                                   name="estimated_time_minutes"
                                   value={routeForm.estimated_time_minutes}
                                   onChange={(event) =>
                                        setRouteForm((prev) => ({ ...prev, estimated_time_minutes: event.target.value }))
                                   }
                                   required
                              />
                         </label>
                         <button type="submit" className="full-width" disabled={loading("createRoute")}>
                              {loading("createRoute") ? "Menyimpan..." : "Tambah Rute"}
                         </button>
                    </form>
                    <DataTable rows={datasets.routes} />
               </section>

               <section className="panel">
                    <div className="panel-header">
                         <div>
                              <p className="eyebrow">Schedule Service</p>
                              <h2>Penjadwalan Perjalanan</h2>
                         </div>
                         <div className="actions">
                              <button type="button" onClick={() => fetchEntity("schedules")} disabled={loading("fetch-schedules")}>
                                   {loading("fetch-schedules") ? "Memuat..." : "Muat Data"}
                              </button>
                         </div>
                    </div>
                    <form onSubmit={createSchedule} className="form-grid">
                         <label>
                              Bus ID
                              <input
                                   type="number"
                                   min="1"
                                   name="bus_id"
                                   value={scheduleForm.bus_id}
                                   onChange={(event) => setScheduleForm((prev) => ({ ...prev, bus_id: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Route ID
                              <input
                                   type="number"
                                   min="1"
                                   name="route_id"
                                   value={scheduleForm.route_id}
                                   onChange={(event) => setScheduleForm((prev) => ({ ...prev, route_id: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Waktu Berangkat
                              <input
                                   type="datetime-local"
                                   name="departure_time"
                                   value={scheduleForm.departure_time}
                                   onChange={(event) =>
                                        setScheduleForm((prev) => ({ ...prev, departure_time: event.target.value }))
                                   }
                                   required
                              />
                         </label>
                         <label>
                              Waktu Tiba
                              <input
                                   type="datetime-local"
                                   name="arrival_time"
                                   value={scheduleForm.arrival_time}
                                   onChange={(event) =>
                                        setScheduleForm((prev) => ({ ...prev, arrival_time: event.target.value }))
                                   }
                                   required
                              />
                         </label>
                         <button type="submit" className="full-width" disabled={loading("createSchedule")}>
                              {loading("createSchedule") ? "Menyimpan..." : "Buat Jadwal"}
                         </button>
                    </form>
                    <DataTable rows={datasets.schedules} />
               </section>

               <section className="panel">
                    <div className="panel-header">
                         <div>
                              <p className="eyebrow">Tracking Service</p>
                              <h2>Monitoring Real-time</h2>
                         </div>
                         <div className="actions">
                              <button type="button" onClick={() => fetchEntity("trackings")} disabled={loading("fetch-trackings")}>
                                   {loading("fetch-trackings") ? "Memuat..." : "Muat Data"}
                              </button>
                         </div>
                    </div>
                    <form onSubmit={upsertTracking} className="form-grid">
                         <label>
                              Bus ID
                              <input
                                   type="number"
                                   min="1"
                                   name="bus_id"
                                   value={trackingForm.bus_id}
                                   onChange={(event) => setTrackingForm((prev) => ({ ...prev, bus_id: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Latitude
                              <input
                                   type="number"
                                   step="0.0001"
                                   name="latitude"
                                   value={trackingForm.latitude}
                                   onChange={(event) => setTrackingForm((prev) => ({ ...prev, latitude: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Longitude
                              <input
                                   type="number"
                                   step="0.0001"
                                   name="longitude"
                                   value={trackingForm.longitude}
                                   onChange={(event) => setTrackingForm((prev) => ({ ...prev, longitude: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Kecepatan (km/jam)
                              <input
                                   type="number"
                                   step="0.1"
                                   name="speed"
                                   value={trackingForm.speed}
                                   onChange={(event) => setTrackingForm((prev) => ({ ...prev, speed: event.target.value }))}
                                   required
                              />
                         </label>
                         <label>
                              Status
                              <select
                                   name="status"
                                   value={trackingForm.status}
                                   onChange={(event) => setTrackingForm((prev) => ({ ...prev, status: event.target.value }))}
                              >
                                   <option value="on-time">On Time</option>
                                   <option value="delayed">Delayed</option>
                                   <option value="maintenance">Maintenance</option>
                              </select>
                         </label>
                         <button type="submit" className="full-width" disabled={loading("createTracking")}>
                              {loading("createTracking") ? "Menyimpan..." : "Simpan Tracking"}
                         </button>
                    </form>
                    <DataTable rows={datasets.trackings} />
               </section>
          </div>
     );
}

export default App;
