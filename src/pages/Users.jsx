import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUsers,
  createUser,
  updateUser,
  addBalance,
  deleteUser,
} from "../store/slices/usersSlice";
import {
  Users as UsersIcon,
  Plus,
  Edit3,
  Trash2,
  Wallet,
  Loader2,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Shield,
  UserCheck,
  UserX,
} from "lucide-react";
import toast from "react-hot-toast";

const Users = () => {
  const dispatch = useDispatch();
  const { users, pagination, isLoading } = useSelector((state) => state.users);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Form states
  const [createForm, setCreateForm] = useState({
    username: "",
    password: "",
    role: "user",
    balance: 0,
  });
  const [editForm, setEditForm] = useState({
    role: "",
    balance: 0,
    isActive: true,
  });
  const [balanceAmount, setBalanceAmount] = useState("");

  useEffect(() => {
    dispatch(
      fetchUsers({ page: currentPage, limit: 20, role: roleFilter, search }),
    );
  }, [dispatch, currentPage, roleFilter]);

  const handleSearch = () => {
    setCurrentPage(1);
    dispatch(fetchUsers({ page: 1, limit: 20, role: roleFilter, search }));
  };

  const handleCreate = async () => {
    if (!createForm.username || !createForm.password) {
      toast.error("Username and password required");
      return;
    }
    const res = await dispatch(createUser(createForm));
    if (res.meta.requestStatus === "fulfilled") {
      toast.success("User created successfully!");
      setShowCreateModal(false);
      setCreateForm({ username: "", password: "", role: "user", balance: 0 });
      dispatch(
        fetchUsers({ page: currentPage, limit: 20, role: roleFilter, search }),
      );
    } else {
      toast.error(res.payload || "Failed to create user");
    }
  };

  const handleEdit = async () => {
    const res = await dispatch(
      updateUser({ id: selectedUser._id, data: editForm }),
    );
    if (res.meta.requestStatus === "fulfilled") {
      toast.success("User updated!");
      setShowEditModal(false);
      dispatch(
        fetchUsers({ page: currentPage, limit: 20, role: roleFilter, search }),
      );
    } else {
      toast.error(res.payload || "Failed to update");
    }
  };

  const handleAddBalance = async () => {
    if (!balanceAmount || Number(balanceAmount) <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    const res = await dispatch(
      addBalance({ id: selectedUser._id, amount: Number(balanceAmount) }),
    );
    if (res.meta.requestStatus === "fulfilled") {
      toast.success(res.payload.message || "Balance added!");
      setShowBalanceModal(false);
      setBalanceAmount("");
      dispatch(
        fetchUsers({ page: currentPage, limit: 20, role: roleFilter, search }),
      );
    } else {
      toast.error(res.payload || "Failed to add balance");
    }
  };

  const handleDelete = async () => {
    const res = await dispatch(deleteUser(selectedUser._id));
    if (res.meta.requestStatus === "fulfilled") {
      toast.success("User deleted!");
      setShowDeleteModal(false);
      dispatch(
        fetchUsers({ page: currentPage, limit: 20, role: roleFilter, search }),
      );
    } else {
      toast.error(res.payload || "Failed to delete");
    }
  };

  const openEdit = (user) => {
    setSelectedUser(user);
    setEditForm({
      role: user.role,
      balance: user.balance,
      isActive: user.isActive,
    });
    setShowEditModal(true);
  };

  const openBalance = (user) => {
    setSelectedUser(user);
    setBalanceAmount("");
    setShowBalanceModal(true);
  };

  const openDelete = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const roleBadge = (role) => {
    const styles = {
      admin: "bg-red-500/10 text-red-500 border-red-500/20",
      reseller: "bg-purple-500/10 text-purple-500 border-purple-500/20",
      user: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    };
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[role] || styles.user}`}
      >
        <Shield className="w-3 h-3" />
        {role}
      </span>
    );
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <UsersIcon className="w-7 h-7 text-[#2563eb]" />
          User Management
        </h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="reseller">Reseller</option>
          <option value="admin">Admin</option>
        </select>
        <button
          onClick={handleSearch}
          className="px-4 py-2.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg text-sm font-medium transition-colors cursor-pointer"
        >
          Search
        </button>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-[#2563eb]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    User
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Role
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Balance
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Referral
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Created
                  </th>
                  <th className="text-right px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {users && users.length > 0 ? (
                  users.map((u) => (
                    <tr
                      key={u._id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br from-[#2563eb] to-[#7c3aed] rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md">
                            {u.username?.charAt(0)?.toUpperCase() || "U"}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-white">
                              {u.username}
                            </p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">{roleBadge(u.role)}</td>
                      <td className="px-5 py-4 font-semibold text-slate-800 dark:text-white">
                        Rp {(u.balance || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        {u.isActive ? (
                          <span className="inline-flex items-center gap-1 text-green-500 text-xs font-semibold">
                            <UserCheck className="w-3.5 h-3.5" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-500 text-xs font-semibold">
                            <UserX className="w-3.5 h-3.5" /> Disabled
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-slate-500">
                        {u.referralCode || "-"}
                      </td>
                      <td className="px-5 py-4 text-slate-500 text-xs">
                        {u.createdAt
                          ? new Date(u.createdAt).toLocaleDateString()
                          : "-"}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openBalance(u)}
                            title="Add Balance"
                            className="p-2 rounded-lg text-green-500 hover:bg-green-50 dark:hover:bg-green-500/10 transition-colors cursor-pointer"
                          >
                            <Wallet className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEdit(u)}
                            title="Edit User"
                            className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDelete(u)}
                            title="Delete User"
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-5 py-12 text-center text-slate-400"
                    >
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <span className="text-sm text-slate-500">
              Showing page {pagination.page} of {pagination.pages} (
              {pagination.total} total)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(pagination.pages, p + 1))
                }
                disabled={currentPage >= pagination.pages}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <Modal
          title="Create New User"
          onClose={() => setShowCreateModal(false)}
        >
          <div className="space-y-4">
            <InputField
              label="Username"
              value={createForm.username}
              onChange={(v) => setCreateForm({ ...createForm, username: v })}
              placeholder="Enter username"
            />
            <InputField
              label="Password"
              type="password"
              value={createForm.password}
              onChange={(v) => setCreateForm({ ...createForm, password: v })}
              placeholder="Enter password"
            />
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Role
              </label>
              <select
                value={createForm.role}
                onChange={(e) =>
                  setCreateForm({ ...createForm, role: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
              >
                <option value="user">User</option>
                <option value="reseller">Reseller</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <InputField
              label="Initial Balance"
              type="number"
              value={createForm.balance}
              onChange={(v) =>
                setCreateForm({ ...createForm, balance: Number(v) })
              }
              placeholder="0"
            />
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleCreate}
                className="flex-1 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Create User
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-6 py-2.5 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <Modal
          title={`Edit: ${selectedUser.username}`}
          onClose={() => setShowEditModal(false)}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Role
              </label>
              <select
                value={editForm.role}
                onChange={(e) =>
                  setEditForm({ ...editForm, role: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
              >
                <option value="user">User</option>
                <option value="reseller">Reseller</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <InputField
              label="Balance"
              type="number"
              value={editForm.balance}
              onChange={(v) => setEditForm({ ...editForm, balance: Number(v) })}
            />
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Active
              </label>
              <button
                onClick={() =>
                  setEditForm({ ...editForm, isActive: !editForm.isActive })
                }
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${editForm.isActive ? "bg-green-500" : "bg-slate-300 dark:bg-slate-600"}`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${editForm.isActive ? "translate-x-5" : ""}`}
                />
              </button>
              <span className="text-sm text-slate-500">
                {editForm.isActive ? "Active" : "Disabled"}
              </span>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleEdit}
                className="flex-1 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Save Changes
              </button>
              <button
                onClick={() => setShowEditModal(false)}
                className="px-6 py-2.5 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Balance Modal */}
      {showBalanceModal && selectedUser && (
        <Modal
          title={`Add Balance: ${selectedUser.username}`}
          onClose={() => setShowBalanceModal(false)}
        >
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
              <p className="text-sm text-slate-500">Current Balance</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">
                Rp {(selectedUser.balance || 0).toLocaleString()}
              </p>
            </div>
            <InputField
              label="Amount to Add"
              type="number"
              value={balanceAmount}
              onChange={setBalanceAmount}
              placeholder="Enter amount"
            />
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleAddBalance}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Add Balance
              </button>
              <button
                onClick={() => setShowBalanceModal(false)}
                className="px-6 py-2.5 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedUser && (
        <Modal title="Delete User" onClose={() => setShowDeleteModal(false)}>
          <div className="space-y-4">
            <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-4">
              <p className="text-sm text-red-700 dark:text-red-400">
                Are you sure you want to delete{" "}
                <strong>{selectedUser.username}</strong>? This action cannot be
                undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Delete User
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-6 py-2.5 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// Reusable Modal Component
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div
      className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    />
    <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-md p-6 animate-fadeIn">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white">
          {title}
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4 text-slate-400" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

// Reusable Input
const InputField = ({
  label,
  type = "text",
  value,
  onChange,
  placeholder = "",
}) => (
  <div>
    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
      {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-transparent transition"
    />
  </div>
);

export default Users;
