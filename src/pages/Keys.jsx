import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchKeys,
  fetchKeyStats,
  createKeys,
  deleteKey,
} from "../store/slices/keysSlice";
import {
  Key,
  Plus,
  Trash2,
  Loader2,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Package,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
} from "lucide-react";
import toast from "react-hot-toast";

const Keys = () => {
  const dispatch = useDispatch();
  const { keys, stats, pagination, isLoading, statsLoading } = useSelector(
    (state) => state.keys,
  );

  const [statusFilter, setStatusFilter] = useState("");
  const [gameFilter, setGameFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Create modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedKey, setSelectedKey] = useState(null);
  const [createForm, setCreateForm] = useState({
    game: "PUBG Mobile",
    duration: 30,
    maxDevices: 1,
    price: 50000,
    quantity: 10,
  });

  useEffect(() => {
    dispatch(fetchKeyStats());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchKeys({
        page: currentPage,
        limit: 20,
        status: statusFilter,
        game: gameFilter,
      }),
    );
  }, [dispatch, currentPage, statusFilter, gameFilter]);

  const handleCreate = async () => {
    if (!createForm.game || !createForm.price || !createForm.quantity) {
      toast.error("Please fill in all fields");
      return;
    }
    const res = await dispatch(createKeys(createForm));
    if (res.meta.requestStatus === "fulfilled") {
      toast.success(res.payload.message || "Keys created!");
      setShowCreateModal(false);
      setCreateForm({
        game: "PUBG Mobile",
        duration: 30,
        maxDevices: 1,
        price: 50000,
        quantity: 10,
      });
      dispatch(
        fetchKeys({
          page: currentPage,
          limit: 20,
          status: statusFilter,
          game: gameFilter,
        }),
      );
      dispatch(fetchKeyStats());
    } else {
      toast.error(res.payload || "Failed to create keys");
    }
  };

  const handleDelete = async () => {
    const res = await dispatch(deleteKey(selectedKey._id));
    if (res.meta.requestStatus === "fulfilled") {
      toast.success("Key deleted!");
      setShowDeleteModal(false);
      dispatch(fetchKeyStats());
    } else {
      toast.error(res.payload || "Failed to delete key");
    }
  };

  const statusBadge = (status) => {
    const config = {
      available: {
        color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        icon: CheckCircle,
      },
      sold: {
        color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        icon: Package,
      },
      expired: {
        color: "bg-red-500/10 text-red-500 border-red-500/20",
        icon: XCircle,
      },
      banned: {
        color: "bg-orange-500/10 text-orange-500 border-orange-500/20",
        icon: XCircle,
      },
    };
    const c = config[status] || config.available;
    const Icon = c.icon;
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${c.color}`}
      >
        <Icon className="w-3 h-3" /> {status}
      </span>
    );
  };

  const statCards = [
    {
      label: "Total Keys",
      value: stats?.total || 0,
      icon: Key,
      gradient: "from-blue-500 to-blue-600",
    },
    {
      label: "Available",
      value: stats?.available || 0,
      icon: CheckCircle,
      gradient: "from-emerald-500 to-emerald-600",
    },
    {
      label: "Sold",
      value: stats?.sold || 0,
      icon: Package,
      gradient: "from-purple-500 to-purple-600",
    },
    {
      label: "Expired",
      value: stats?.expired || 0,
      icon: Clock,
      gradient: "from-orange-500 to-orange-600",
    },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Key className="w-7 h-7 text-[#2563eb]" />
          Key Management
        </h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Keys
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((card, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1">
                  {statsLoading ? "..." : card.value}
                </p>
              </div>
              <div
                className={`w-11 h-11 bg-gradient-to-br ${card.gradient} rounded-xl flex items-center justify-center shadow-lg`}
              >
                <card.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
        >
          <option value="">All Status</option>
          <option value="available">Available</option>
          <option value="sold">Sold</option>
          <option value="expired">Expired</option>
        </select>
        <input
          type="text"
          placeholder="Filter by game..."
          value={gameFilter}
          onChange={(e) => {
            setGameFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="flex-1 px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
        />
      </div>

      {/* Keys Table */}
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
                    Key Code
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Game
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Price
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Sold To
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Created
                  </th>
                  <th className="text-right px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {keys && keys.length > 0 ? (
                  keys.map((k) => (
                    <tr
                      key={k._id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                    >
                      <td className="px-5 py-4 font-mono text-xs text-slate-800 dark:text-slate-200 font-semibold">
                        {k.keyCode}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {k.game}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {k.duration} Days
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-800 dark:text-white">
                        Rp {(k.price || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-4">{statusBadge(k.status)}</td>
                      <td className="px-5 py-4 text-slate-500">
                        {k.soldTo?.username || "-"}
                      </td>
                      <td className="px-5 py-4 text-slate-500 text-xs">
                        {new Date(k.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedKey(k);
                            setShowDeleteModal(true);
                          }}
                          title="Delete Key"
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-5 py-12 text-center text-slate-400"
                    >
                      No keys found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.pages > 1 && (
          <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <span className="text-sm text-slate-500">
              Page {pagination.page} of {pagination.pages} ({pagination.total}{" "}
              total)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(pagination.pages, p + 1))
                }
                disabled={currentPage >= pagination.pages}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Keys Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowCreateModal(false)}
          />
          <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-md p-6 animate-fadeIn">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                Create Keys (Bulk)
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Game
                </label>
                <input
                  type="text"
                  value={createForm.game}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, game: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    value={createForm.duration}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        duration: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Max Devices
                  </label>
                  <input
                    type="number"
                    value={createForm.maxDevices}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        maxDevices: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Price (Rp)
                  </label>
                  <input
                    type="number"
                    value={createForm.price}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={createForm.quantity}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        quantity: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleCreate}
                  className="flex-1 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  Create {createForm.quantity} Keys
                </button>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-2.5 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Key Modal */}
      {showDeleteModal && selectedKey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowDeleteModal(false)}
          />
          <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-md p-6 animate-fadeIn">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
              Delete Key
            </h3>
            <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-4 mb-4">
              <p className="text-sm text-red-700 dark:text-red-400">
                Delete key{" "}
                <strong className="font-mono">{selectedKey.keyCode}</strong>?
                This cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 rounded-lg cursor-pointer"
              >
                Delete
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-6 py-2.5 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 font-medium cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Keys;
