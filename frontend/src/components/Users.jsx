
import { useEffect, useState } from "react";
import axios from "axios";

function Users() {

  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("User");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  // GET - Fetch users
  useEffect(() => {
    axios.get("http://localhost:3000/api/users")
      .then((response) => {
        setUsers(response.data);
      })
      .catch((error) => {
        console.log(error);
      });
  }, []);

  // Reset form
  const resetForm = () => {
    setName("");
    setEmail("");
    setRole("User");
    setEditId(null);
    setShowForm(false);
  };

  // POST - Add user
  const addUser = () => {
    axios.post("http://localhost:3000/api/users", {
      name,
      email,
      role
    })
    .then((response) => {
      setUsers([...users, response.data]);
      resetForm();
    })
    .catch((error) => {
      console.log(error.response?.data || error);
    });
  };

  // DELETE - Delete user
  const deleteUser = (id) => {
    axios.delete(`http://localhost:3000/api/users/${id}`)
      .then(() => {
        setUsers(
          users.filter((user) => (user._id || user.id) !== id)
        );
      })
      .catch((error) => {
        console.log(error.response?.data || error);
      });
  };

  // Load user details for editing
  const editUser = (user) => {
    setEditId(user._id || user.id);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    setShowForm(true);
  };

  // PUT - Update user
  const updateUser = () => {
    axios.put(`http://localhost:3000/api/users/${editId}`, {
      name,
      email,
      role
    })
    .then((response) => {
      const updatedUser = response.data.user || response.data;

      setUsers(
        users.map((user) =>
          (user._id || user.id) === editId
            ? updatedUser
            : user
        )
      );

      resetForm();
    })
    .catch((error) => {
      console.log(error.response?.data || error);
    });
  };

  return (
    <div className="users-page">

      {/* Header */}
      <div className="tasks-header">
        <div>
          <h2>Users</h2>
          <p>Manage application users.</p>
        </div>

        <button
          className="add-button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add User
        </button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="task-form">

          <h3>{editId ? "Edit User" : "Add New User"}</h3>

          <input
            type="text"
            placeholder="Enter Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="User">User</option>
            <option value="Admin">Admin</option>
          </select>

          <button
            className="add-button"
            disabled={!name.trim() || !email.trim()}
            onClick={editId ? updateUser : addUser}
          >
            {editId ? "Update User" : "Add User"}
          </button>

          <button
            className="cancel-button"
            onClick={resetForm}
          >
            Cancel
          </button>

        </div>
      )}

      {/* Users Table */}
      <div className="tasks-table">

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="4">No users available</td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user._id || user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>

                  <td>
                    <button
                      className="edit-button"
                      onClick={() => editUser(user)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() =>
                        deleteUser(user._id || user.id)
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

      </div>

    </div>
  );
}

export default Users;
