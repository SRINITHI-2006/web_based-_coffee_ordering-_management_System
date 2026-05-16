import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { saveCustomer, updateCustomer, getCustomerMe } from "../../services/customerService";
import { saveStaff } from "../../services/staffService";

export default function UserProfile() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    contactNumber: "",
    address: "",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [profileExists, setProfileExists] = useState(false); // FIX: track if profile already exists

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        if (user?.role === "CUSTOMER") {
          const c = await getCustomerMe();
          if (c?.firstName) {
            setForm({
              firstName: c.firstName || "",
              lastName: c.lastName || "",
              contactNumber: c.contactNumber || "",
              address: c.address || "",
            });
            setProfileExists(true); // Profile already exists → use PUT on save
          }
        }
      } catch (e) {
        // 400/404 means no profile yet — that's OK, user will create one
        if (e?.response?.status !== 400 && e?.response?.status !== 404) {
          setErr("Failed to fetch profile");
        }
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchProfile();
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    setLoading(true);
    try {
      if (user.role === "CUSTOMER") {
        /**
         * FIX: Backend returns 400 if POST /customers/save is called when profile
         * already exists. We check profileExists and use PUT /customers/update instead.
         */
        if (profileExists) {
          await updateCustomer(form);
          setMsg("Profile updated successfully.");
        } else {
          await saveCustomer(form);
          setMsg("Profile created successfully.");
          setProfileExists(true);
        }
      } else {
        // CHEF or WAITER
        const payload = {
          firstName: form.firstName,
          lastName: form.lastName,
          contactNumber: form.contactNumber,
          staffType: user.role,
          shiftStart: "09:00",
          shiftEnd: "17:00",
        };
        await saveStaff(payload);
        setMsg("Staff profile saved.");
      }
    } catch (e) {
      setErr(e?.response?.data || "Failed to save profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 720, margin: "0 auto" }}>
      <h2 className="section-title">
        Your Profile ({user?.role})
      </h2>
      <form onSubmit={save}>
        <div className="form-row">
          <div>
            <label>First Name</label>
            <input
              className="input"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              required
            />
          </div>
          <div>
            <label>Last Name</label>
            <input
              className="input"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              required
            />
          </div>
        </div>
        <div className="form-row">
          <div>
            <label>Contact Number</label>
            <input
              className="input"
              value={form.contactNumber}
              onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
              required
            />
          </div>
          {user?.role === "CUSTOMER" && (
            <div>
              <label>Address</label>
              <input
                className="input"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Delivery address"
              />
            </div>
          )}
        </div>

        {msg && <p className="badge success" style={{ marginTop: 10 }}>{msg}</p>}
        {err && <p className="badge danger" style={{ marginTop: 10 }}>{err}</p>}

        <div className="actions" style={{ marginTop: 14 }}>
          <button className="btn" disabled={loading}>
            {loading ? "Saving..." : profileExists ? "Update Profile" : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}