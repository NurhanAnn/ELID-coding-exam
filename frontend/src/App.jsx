import { useEffect, useState } from "react";
import { api } from "./api";

function App() {
  const [devices, setDevices] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [showTransactions, setShowTransactions] = useState(false);
  const [name, setName] = useState("");
  const [deviceType, setDeviceType] = useState("access_controller");
  const [ipAddress, setIpAddress] = useState("");

  const loadDevices = () => api("/devices").then(setDevices);
  
  const loadTransactions = () => api("/transactions").then(setTransactions);

  useEffect(() => {
    loadDevices();
  }, []);

  const createDevice = async () => {
    if (!name.trim() || !ipAddress.trim()) {
      alert("Please provide device name and IP address");
      return;
    }

    await api("/devices", {
      method: "POST",
      body: JSON.stringify({ 
        name: name.trim(), 
        device_type: deviceType,
        ip_address: ipAddress.trim()
      }),
    });
    
    setName("");
    setIpAddress("");
    setDeviceType("access_controller");
    loadDevices();
  };

  const activateDevice = async (id) => {
    await api(`/devices/${id}/activate`, { method: "POST" });
    loadDevices();
  };

  const deactivateDevice = async (id) => {
    await api(`/devices/${id}/deactivate`, { method: "POST" });
    loadDevices();
  };

  const handleViewTransactions = () => {
    setShowTransactions(true);
    loadTransactions();
  };

  const getDeviceTypeLabel = (type) => {
    const labels = {
      access_controller: "Access Controller",
      face_reader: "Face Recognition Reader",
      anpr: "ANPR"
    };
    return labels[type] || type;
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div style={{ 
      fontFamily: "system-ui, sans-serif", 
      minHeight: "100vh",
      backgroundColor: "#f8f9fa",
      padding: "40px 20px"
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h1 style={{ 
          borderBottom: "3px solid #007bff", 
          paddingBottom: "15px",
          marginBottom: "30px",
          fontSize: "32px",
          color: "#212529"
        }}>
          Device Management System
        </h1>

        {/* Add Device Section */}
        <div style={{ 
          backgroundColor: "white", 
          padding: "30px", 
          borderRadius: "12px", 
          marginBottom: "30px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
        }}>
          <h2 style={{ marginTop: 0, marginBottom: "20px", color: "#212529" }}>Add New Device</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#495057" }}>Device Name</label>
            <input 
              value={name} 
              onChange={e => setName(e.target.value)}
              placeholder="Enter device name"
              style={{ 
                width: "100%", 
                padding: "10px 12px", 
                borderRadius: "6px", 
                border: "1px solid #ced4da",
                fontSize: "14px",
                boxSizing: "border-box"
              }}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#495057" }}>IP Address</label>
            <input 
              value={ipAddress} 
              onChange={e => setIpAddress(e.target.value)}
              placeholder="e.g., 192.168.1.100"
              style={{ 
                width: "100%", 
                padding: "10px 12px", 
                borderRadius: "6px", 
                border: "1px solid #ced4da",
                fontSize: "14px",
                boxSizing: "border-box"
              }}
            />
          </div>
        </div>
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#495057" }}>Device Type</label>
          <select 
            value={deviceType}
            onChange={e => setDeviceType(e.target.value)}
            style={{ 
              width: "100%", 
              padding: "10px 12px", 
              borderRadius: "6px", 
              border: "1px solid #ced4da",
              fontSize: "14px",
              boxSizing: "border-box",
              cursor: "pointer"
            }}
          >
            <option value="access_controller">Access Controller</option>
            <option value="face_reader">Face Recognition Reader</option>
            <option value="anpr">ANPR</option>
          </select>
        </div>
        <button 
          onClick={createDevice}
          style={{ 
            padding: "12px 24px", 
            backgroundColor: "#007bff", 
            color: "white", 
            border: "none", 
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "15px",
            transition: "background-color 0.2s"
          }}
          onMouseEnter={e => e.target.style.backgroundColor = "#0056b3"}
          onMouseLeave={e => e.target.style.backgroundColor = "#007bff"}
        >
          Add Device
        </button>
      </div>

      {/* Devices List Section */}
      <div style={{ 
        backgroundColor: "white", 
        padding: "30px", 
        borderRadius: "12px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        marginBottom: "30px"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 style={{ margin: 0, color: "#212529" }}>Devices ({devices.length})</h2>
          <button 
            onClick={handleViewTransactions}
            style={{ 
              padding: "10px 20px", 
              backgroundColor: "#28a745", 
              color: "white", 
              border: "none", 
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "14px",
              transition: "background-color 0.2s"
            }}
            onMouseEnter={e => e.target.style.backgroundColor = "#218838"}
            onMouseLeave={e => e.target.style.backgroundColor = "#28a745"}
          >
            View All Transactions
          </button>
        </div>

        {devices.length === 0 ? (
          <p style={{ color: "#6c757d", fontStyle: "italic", textAlign: "center", padding: "40px 0" }}>
            No devices added yet. Add your first device above.
          </p>
        ) : (
          <div style={{ display: "grid", gap: "15px" }}>
            {devices.map(device => (
              <div 
                key={device.id}
                style={{ 
                  border: "1px solid #e9ecef", 
                  borderRadius: "8px", 
                  padding: "20px",
                  backgroundColor: "#f8f9fa",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transition: "box-shadow 0.2s"
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)"}
                onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}
              >
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: "0 0 12px 0", color: "#212529" }}>{device.name}</h3>
                  <div style={{ display: "flex", gap: "24px", fontSize: "14px", color: "#6c757d" }}>
                    <span><strong>Type:</strong> {getDeviceTypeLabel(device.device_type)}</span>
                    <span><strong>IP:</strong> {device.ip_address}</span>
                    <span>
                      <strong>Status:</strong>{" "}
                      <span style={{ 
                        color: device.status === "active" ? "#28a745" : "#dc3545",
                        fontWeight: "600"
                      }}>
                        {device.status.toUpperCase()}
                      </span>
                    </span>
                  </div>
                </div>
                <div>
                  {device.status === "inactive" ? (
                    <button 
                      onClick={() => activateDevice(device.id)}
                      style={{ 
                        padding: "10px 20px", 
                        backgroundColor: "#28a745", 
                        color: "white", 
                        border: "none", 
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "14px",
                        transition: "background-color 0.2s"
                      }}
                      onMouseEnter={e => e.target.style.backgroundColor = "#218838"}
                      onMouseLeave={e => e.target.style.backgroundColor = "#28a745"}
                    >
                      Activate
                    </button>
                  ) : (
                    <button 
                      onClick={() => deactivateDevice(device.id)}
                      style={{ 
                        padding: "10px 20px", 
                        backgroundColor: "#dc3545", 
                        color: "white", 
                        border: "none", 
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "14px",
                        transition: "background-color 0.2s"
                      }}
                      onMouseEnter={e => e.target.style.backgroundColor = "#c82333"}
                      onMouseLeave={e => e.target.style.backgroundColor = "#dc3545"}
                    >
                      Deactivate
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transactions Modal */}
      {showTransactions && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.6)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px"
        }}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "30px",
            maxWidth: "1000px",
            width: "100%",
            maxHeight: "85vh",
            overflow: "auto",
            boxShadow: "0 10px 40px rgba(0,0,0,0.2)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "25px" }}>
              <h2 style={{ margin: 0, color: "#212529" }}>All Transactions ({transactions.length})</h2>
              <button 
                onClick={() => setShowTransactions(false)}
                style={{ 
                  padding: "10px 20px", 
                  backgroundColor: "#6c757d", 
                  color: "white", 
                  border: "none", 
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "14px",
                  transition: "background-color 0.2s"
                }}
                onMouseEnter={e => e.target.style.backgroundColor = "#5a6268"}
                onMouseLeave={e => e.target.style.backgroundColor = "#6c757d"}
              >
                Close
              </button>
            </div>

            {transactions.length === 0 ? (
              <p style={{ color: "#6c757d", fontStyle: "italic", textAlign: "center", padding: "40px 0" }}>
                No transactions recorded yet.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ backgroundColor: "#f8f9fa", borderBottom: "2px solid #dee2e6" }}>
                      <th style={{ padding: "14px 16px", textAlign: "left", fontWeight: "600", color: "#495057" }}>Timestamp</th>
                      <th style={{ padding: "14px 16px", textAlign: "left", fontWeight: "600", color: "#495057" }}>Device</th>
                      <th style={{ padding: "14px 16px", textAlign: "left", fontWeight: "600", color: "#495057" }}>User</th>
                      <th style={{ padding: "14px 16px", textAlign: "left", fontWeight: "600", color: "#495057" }}>Event</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map(transaction => (
                      <tr key={transaction.transaction_id} style={{ borderBottom: "1px solid #e9ecef" }}>
                        <td style={{ padding: "14px 16px", fontSize: "14px", color: "#495057" }}>
                          {formatTimestamp(transaction.timestamp)}
                        </td>
                        <td style={{ padding: "14px 16px", fontSize: "14px", color: "#495057" }}>
                          {devices.find(d => d.id === transaction.device_id)?.name || transaction.device_id}
                        </td>
                        <td style={{ padding: "14px 16px", fontSize: "14px", color: "#495057" }}>
                          {transaction.username}
                        </td>
                        <td style={{ padding: "14px 16px" }}>
                          <span style={{
                            padding: "6px 12px",
                            borderRadius: "6px",
                            backgroundColor: "#e7f3ff",
                            fontSize: "13px",
                            fontWeight: "500",
                            color: "#004085"
                          }}>
                            {transaction.event_type || transaction.message}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
    </div>
  );
}

export default App;