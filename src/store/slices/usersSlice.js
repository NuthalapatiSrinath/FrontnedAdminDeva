import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (
    { page = 1, limit = 20, role = "", search = "" } = {},
    { rejectWithValue },
  ) => {
    try {
      const params = new URLSearchParams({ page, limit });
      if (role) params.append("role", role);
      if (search) params.append("search", search);
      const res = await api.get(`/admin/users?${params}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load users",
      );
    }
  },
);

export const fetchSingleUser = createAsyncThunk(
  "users/fetchSingleUser",
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.get(`/admin/users/${id}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load user",
      );
    }
  },
);

export const createUser = createAsyncThunk(
  "users/createUser",
  async (userData, { rejectWithValue }) => {
    try {
      const res = await api.post("/admin/users", userData);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create user",
      );
    }
  },
);

export const updateUser = createAsyncThunk(
  "users/updateUser",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/admin/users/${id}`, data);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update user",
      );
    }
  },
);

export const addBalance = createAsyncThunk(
  "users/addBalance",
  async ({ id, amount }, { rejectWithValue }) => {
    try {
      const res = await api.post(`/admin/users/${id}/balance`, { amount });
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add balance",
      );
    }
  },
);

export const deleteUser = createAsyncThunk(
  "users/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.delete(`/admin/users/${id}`);
      return { ...res.data, id };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete user",
      );
    }
  },
);

const usersSlice = createSlice({
  name: "users",
  initialState: {
    users: [],
    selectedUser: null,
    pagination: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    clearUsersError: (state) => {
      state.error = null;
    },
    clearSelectedUser: (state) => {
      state.selectedUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users = action.payload.users;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        if (action.payload.user) state.users.unshift(action.payload.user);
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        const updated = action.payload.user;
        if (updated) {
          const idx = state.users.findIndex(
            (u) => u._id === updated._id || u._id === updated.id,
          );
          if (idx !== -1)
            state.users[idx] = { ...state.users[idx], ...updated };
        }
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((u) => u._id !== action.payload.id);
      })
      .addCase(fetchSingleUser.fulfilled, (state, action) => {
        state.selectedUser = action.payload.user;
      });
  },
});

export const { clearUsersError, clearSelectedUser } = usersSlice.actions;
export default usersSlice.reducer;
