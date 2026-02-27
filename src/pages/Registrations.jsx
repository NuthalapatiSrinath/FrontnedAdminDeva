import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchRegistrations,
  revokeRegistration,
} from "../store/slices/registrationsSlice";
import {
  ClipboardList,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Ban,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";

const Registrations = () => {
  const dispatch = useDispatch();
  const { registrations, pagination, isLoading } = useSelector(
    (state) => state.registrations,
  );

  const [gameFilter, setGameFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [selectedReg, setSelectedReg] = useState(null);

  useEffect(() => {
    dispatch(
      fetchRegistrations({
        page: currentPage,
        limit: 20,
        game: gameFilter,
        status: statusFilter,
      }),
    );
  }, [dispatch, currentPage, gameFilter, statusFilter]);

  const handleRevoke = async () => {
    const res = await dispatch(revokeRegistration(selectedReg.id));
    if (res.meta.requestStatus === "fulfilled") {
      toast.success(res.payload.message || "Registration revoked!");
      setShowRevokeModal(false);
    } else {
      toast.error(res.payload || "Failed to revoke");
    }
  };

  const statusBadge = (status) => {
    const config = {
      active: {
        color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        icon: CheckCircle,
      },
      revoked: {
        color: "bg-red-500/10 text-red-500 border-red-500/20",
        icon: XCircle,
      },
      expired: {
        color: "bg-orange-500/10 text-orange-500 border-orange-500/20",
        icon: Clock,
      },
    };
    const c = config[status] || config.active;
    const Icon = c.icon;
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${c.color}`}
      >
        <Icon className="w-3 h-3" /> {status}
      </span>
    );
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-6">
        <ClipboardList className="w-7 h-7 text-[#2563eb]" />
        Registrations
      </h1>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-6 flex flex-col sm:flex-row gap-3">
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
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="revoked">Revoked</option>
          <option value="expired">Expired</option>
        </select>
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
                    ID
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Game
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Username
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Devices
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    User
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Expires
                  </th>
                  <th className="text-right px-5 py-3.5 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {registrations && registrations.length > 0 ? (
                  registrations.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                    >
                      <td className="px-5 py-4 font-semibold text-slate-800 dark:text-white">
                        #{r.id}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {r.game}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {r.username}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {r.duration}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {r.devices}
                      </td>
                      <td className="px-5 py-4 text-slate-500">{r.user}</td>
                      <td className="px-5 py-4">{statusBadge(r.status)}</td>
                      <td className="px-5 py-4 text-slate-500 text-xs">
                        {r.expiresAt
                          ? new Date(r.expiresAt).toLocaleDateString()
                          : "-"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {r.status === "active" && (
                          <button
                            onClick={() => {
                              setSelectedReg(r);
                              setShowRevokeModal(true);
                            }}
                            title="Revoke"
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-5 py-12 text-center text-slate-400"
                    >
                      No registrations found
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
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(pagination.pages, p + 1))
                }
                disabled={currentPage >= pagination.pages}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Revoke Modal */}
      {showRevokeModal && selectedReg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowRevokeModal(false)}
          />
          <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-md p-6 animate-fadeIn">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
              Revoke Registration
            </h3>
            <div className="bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20 rounded-lg p-4 mb-4">
              <p className="text-sm text-orange-700 dark:text-orange-400">
                Revoke registration <strong>#{selectedReg.id}</strong> for{" "}
                <strong>{selectedReg.username}</strong> ({selectedReg.game})?
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleRevoke}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 rounded-lg cursor-pointer"
              >
                Revoke
              </button>
              <button
                onClick={() => setShowRevokeModal(false)}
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

export default Registrations;
